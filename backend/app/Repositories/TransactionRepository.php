<?php

namespace App\Repositories;

use App\Models\Transaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class TransactionRepository
{
    public function paginate(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return Transaction::query()
            ->with(['masjid', 'category', 'donor', 'creator'])
            ->when(isset($filters['masjid_id']), fn(Builder $q) => $q->where('masjid_id', $filters['masjid_id']))
            ->when(isset($filters['transaction_type']), fn(Builder $q) => $q->where('transaction_type', $filters['transaction_type']))
            ->when(isset($filters['category_id']), fn(Builder $q) => $q->where('category_id', $filters['category_id']))
            ->when(isset($filters['start_date']), fn(Builder $q) => $q->whereDate('transaction_date', '>=', $filters['start_date']))
            ->when(isset($filters['end_date']), fn(Builder $q) => $q->whereDate('transaction_date', '<=', $filters['end_date']))
            ->orderByDesc('created_at')
            ->orderByDesc('transaction_date')
            ->paginate($perPage);
    }

    public function find(int $id): ?Transaction
    {
        return Transaction::with(['masjid', 'category', 'donor', 'creator'])->find($id);
    }

    public function findOrFail(int $id): Transaction
    {
        return Transaction::with(['masjid', 'category', 'donor', 'creator'])->findOrFail($id);
    }

    public function create(array $data): Transaction
    {
        $transaction = Transaction::create($data);
        return $transaction->load(['masjid', 'category', 'donor', 'creator']);
    }

    public function update(Transaction $transaction, array $data): Transaction
    {
        $transaction->update($data);
        return $transaction->fresh(['masjid', 'category', 'donor', 'creator']);
    }

    public function delete(Transaction $transaction): bool
    {
        return $transaction->delete();
    }

    public function getTotalByType(int $masjidId, string $type, ?string $startDate = null, ?string $endDate = null): float
    {
        return Transaction::where('masjid_id', $masjidId)
            ->where('transaction_type', $type)
            ->when($startDate, fn(Builder $q) => $q->whereDate('transaction_date', '>=', $startDate))
            ->when($endDate, fn(Builder $q) => $q->whereDate('transaction_date', '<=', $endDate))
            ->sum('amount');
    }

    public function getMonthlyTotals(int $masjidId, int $year): array
    {
        $results = Transaction::where('masjid_id', $masjidId)
            ->whereYear('transaction_date', $year)
            ->selectRaw('MONTH(transaction_date) as month, transaction_type, SUM(amount) as total')
            ->groupByRaw('MONTH(transaction_date), transaction_type')
            ->get();

        $data = [];
        for ($m = 1; $m <= 12; $m++) {
            $data[] = [
                'month' => $m,
                'income' => (float) $results->where('month', $m)->where('transaction_type', 'income')->first()?->total ?? 0,
                'expense' => (float) $results->where('month', $m)->where('transaction_type', 'expense')->first()?->total ?? 0,
            ];
        }
        return $data;
    }
}
