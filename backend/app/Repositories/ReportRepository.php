<?php

namespace App\Repositories;

use App\Models\MonthlyReport;
use Illuminate\Database\Eloquent\Collection;

class ReportRepository
{
    public function getByMasjid(int $masjidId, ?int $year = null): Collection
    {
        return MonthlyReport::where('masjid_id', $masjidId)
            ->when($year, fn($q) => $q->where('year', $year))
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get();
    }

    public function findOrCreate(int $masjidId, int $month, int $year): MonthlyReport
    {
        return MonthlyReport::firstOrCreate(
            ['masjid_id' => $masjidId, 'month' => $month, 'year' => $year],
            ['total_income' => 0, 'total_expense' => 0, 'ending_balance' => 0, 'status' => 'draft']
        );
    }

    public function update(MonthlyReport $report, array $data): MonthlyReport
    {
        $report->update($data);
        return $report->fresh();
    }

    public function getAllPublished(?int $masjidId = null): Collection
    {
        return MonthlyReport::query()
            ->with('masjid')
            ->where('status', 'published')
            ->when($masjidId, fn($q) => $q->where('masjid_id', $masjidId))
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get();
    }
}
