<?php

namespace App\Services;

use App\Models\Transaction;
use App\Repositories\TransactionRepository;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;

class TransactionService
{
    public function __construct(
        private TransactionRepository $repository
    ) {}

    public function list(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->repository->paginate($filters, $perPage);
    }

    public function getById(int $id): Transaction
    {
        return $this->repository->findOrFail($id);
    }

    public function create(array $data, int $userId): Transaction
    {
        $data['created_by'] = $userId;
        $data['transaction_date'] = $data['transaction_date'] ?? now()->toDateString();

        if (isset($data['proof_file']) && $data['proof_file']) {
            $data['proof_file'] = $data['proof_file']->store('proof-files', 'public');
        }

        return $this->repository->create($data);
    }

    public function update(int $id, array $data): Transaction
    {
        $transaction = $this->repository->findOrFail($id);

        if (isset($data['proof_file']) && $data['proof_file']) {
            if ($transaction->proof_file) {
                Storage::disk('public')->delete($transaction->proof_file);
            }
            $data['proof_file'] = $data['proof_file']->store('proof-files', 'public');
        }

        return $this->repository->update($transaction, $data);
    }

    public function delete(int $id): bool
    {
        $transaction = $this->repository->findOrFail($id);
        if ($transaction->proof_file) {
            Storage::disk('public')->delete($transaction->proof_file);
        }
        return $this->repository->delete($transaction);
    }

    public function getSummary(?int $masjidId = null): array
    {
        $totalIncome = 0;
        $totalExpense = 0;

        $chartDataObj = collect();

        if ($masjidId) {
            $totalIncome = $this->repository->getTotalByType($masjidId, 'income');
            $totalExpense = $this->repository->getTotalByType($masjidId, 'expense');
            $chartDataObj = collect($this->repository->getMonthlyTotals($masjidId, now()->year));
        } else {
            $masjids = \App\Models\Masjid::all();
            foreach ($masjids as $masjid) {
                $totalIncome += $this->repository->getTotalByType($masjid->id, 'income');
                $totalExpense += $this->repository->getTotalByType($masjid->id, 'expense');

                $monthly = $this->repository->getMonthlyTotals($masjid->id, now()->year);
                foreach ($monthly as $data) {
                    $existing = $chartDataObj->firstWhere('month', $data['month']);
                    if ($existing) {
                        $existing['income'] += $data['income'];
                        $existing['expense'] += $data['expense'];
                        // need to put it back into the collection properly with updated values
                        $chartDataObj = $chartDataObj->map(function ($item) use ($data) {
                            if ($item['month'] === $data['month']) {
                                $item['income'] += $data['income'];
                                $item['expense'] += $data['expense'];
                            }
                            return $item;
                        });
                    } else {
                        $chartDataObj->push($data);
                    }
                }
            }
        }

        return [
            'total_income' => $totalIncome,
            'total_expense' => $totalExpense,
            'balance' => $totalIncome - $totalExpense,
            'chart_data' => $chartDataObj->sortBy('month')->values()->toArray()
        ];
    }

    public function getMonthlyChart(int $masjidId, int $year): array
    {
        return $this->repository->getMonthlyTotals($masjidId, $year);
    }
}
