<?php

namespace App\Services;

use App\Models\MonthlyReport;
use App\Repositories\ReportRepository;
use App\Repositories\TransactionRepository;
use Illuminate\Database\Eloquent\Collection;

class ReportService
{
    public function __construct(
        private ReportRepository $reportRepository,
        private TransactionRepository $transactionRepository
    ) {}

    public function getReports(?int $masjidId = null): Collection
    {
        return $this->reportRepository->getAllPublished($masjidId);
    }

    public function getMonthlyReport(int $masjidId, int $month, int $year): MonthlyReport
    {
        $report = $this->reportRepository->findOrCreate($masjidId, $month, $year);

        $startDate = sprintf('%04d-%02d-01', $year, $month);
        $endDate = date('Y-m-t', strtotime($startDate));

        $totalIncome = $this->transactionRepository->getTotalByType($masjidId, 'income', $startDate, $endDate);
        $totalExpense = $this->transactionRepository->getTotalByType($masjidId, 'expense', $startDate, $endDate);

        $this->reportRepository->update($report, [
            'total_income' => $totalIncome,
            'total_expense' => $totalExpense,
            'ending_balance' => $totalIncome - $totalExpense,
        ]);

        return $report->fresh('masjid');
    }

    public function publishReport(int $masjidId, int $month, int $year): MonthlyReport
    {
        $report = $this->getMonthlyReport($masjidId, $month, $year);
        $this->reportRepository->update($report, ['status' => 'published']);
        return $report->fresh('masjid');
    }
}
