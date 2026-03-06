<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMasjidRequest;
use App\Services\MasjidService;
use App\Services\TransactionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MasjidController extends Controller
{
    public function __construct(
        private MasjidService $masjidService,
        private TransactionService $transactionService
    ) {}

    public function index(): JsonResponse
    {
        $masjids = $this->masjidService->getAll();

        $masjidsWithBalance = $masjids->map(function ($masjid) {
            $summary = $this->transactionService->getSummary($masjid->id);
            $masjid->balance = $summary['balance'];
            $masjid->total_income = $summary['total_income'];
            $masjid->total_expense = $summary['total_expense'];
            return $masjid;
        });

        return response()->json(['data' => $masjidsWithBalance]);
    }

    public function show(int $id): JsonResponse
    {
        $masjid = $this->masjidService->getById($id);
        $summary = $this->transactionService->getSummary($id);
        $chart = $this->transactionService->getMonthlyChart($id, (int) date('Y'));

        return response()->json([
            'data' => $masjid,
            'summary' => $summary,
            'chart' => $chart,
        ]);
    }

    public function store(StoreMasjidRequest $request): JsonResponse
    {
        $masjid = $this->masjidService->create($request->validated());

        return response()->json([
            'message' => 'Masjid berhasil ditambahkan',
            'data' => $masjid,
        ], 201);
    }

    public function update(StoreMasjidRequest $request, int $id): JsonResponse
    {
        $masjid = $this->masjidService->update($id, $request->validated());

        return response()->json([
            'message' => 'Masjid berhasil diperbarui',
            'data' => $masjid,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->masjidService->delete($id);

        return response()->json([
            'message' => 'Masjid berhasil dihapus',
        ]);
    }
}
