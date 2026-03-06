<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Masjid;
use App\Models\Transaction;
use App\Models\Announcement;
use App\Services\TransactionService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        private TransactionService $transactionService
    ) {}

    public function publicDashboard(\Illuminate\Http\Request $request): JsonResponse
    {
        $masjidId = $request->get('masjid_id');
        $summary = $this->transactionService->getSummary($masjidId);
        $totalMasjid = Masjid::count();
        $totalTransactionsThisMonth = Transaction::whereMonth('transaction_date', now()->month)
            ->whereYear('transaction_date', now()->year)
            ->when($masjidId, fn($q) => $q->where('masjid_id', $masjidId))
            ->count();
        $latestAnnouncements = Announcement::with('masjid')
            ->when($masjidId, fn($q) => $q->where('masjid_id', $masjidId))
            ->orderByDesc('publish_date')
            ->take(5)
            ->get();

        return response()->json([
            'summary' => $summary,
            'total_masjid' => $totalMasjid,
            'total_transactions_this_month' => $totalTransactionsThisMonth,
            'latest_announcements' => $latestAnnouncements,
        ]);
    }
}
