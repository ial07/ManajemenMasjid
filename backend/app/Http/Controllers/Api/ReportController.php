<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function __construct(
        private ReportService $reportService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $masjidId = $request->get('masjid_id');
        $reports = $this->reportService->getReports($masjidId);

        return response()->json(['data' => $reports]);
    }

    public function monthly(Request $request): JsonResponse
    {
        $request->validate([
            'masjid_id' => 'required|exists:masjids,id',
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020',
        ]);

        $report = $this->reportService->getMonthlyReport(
            $request->masjid_id,
            $request->month,
            $request->year
        );

        return response()->json(['data' => $report]);
    }

    public function publish(Request $request): JsonResponse
    {
        $request->validate([
            'masjid_id' => 'required|exists:masjids,id',
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020',
        ]);

        $report = $this->reportService->publishReport(
            $request->masjid_id,
            $request->month,
            $request->year
        );

        return response()->json([
            'message' => 'Laporan berhasil dipublikasikan',
            'data' => $report,
        ]);
    }
}
