<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Services\TransactionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function __construct(
        private TransactionService $transactionService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['masjid_id', 'transaction_type', 'category_id', 'start_date', 'end_date']);
        if ($request->user() && $request->user()->isAdminMasjid()) {
            $filters['masjid_id'] = $request->user()->masjid_id;
        }
        
        $perPage = $request->get('limit', $request->get('per_page', 15));

        $transactions = $this->transactionService->list($filters, $perPage);

        return response()->json($transactions);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $transaction = $this->transactionService->getById($id);
        
        if ($request->user()->isAdminMasjid() && $transaction->masjid_id !== $request->user()->masjid_id) {
            abort(403, 'Unauthorized action.');
        }

        return response()->json(['data' => $transaction]);
    }

    public function store(StoreTransactionRequest $request): JsonResponse
    {
        $validated = $request->validated();
        if ($request->user()->isAdminMasjid()) {
            $validated['masjid_id'] = $request->user()->masjid_id;
        }
        
        $transaction = $this->transactionService->create(
            $validated,
            $request->user()->id
        );

        return response()->json([
            'message' => 'Transaksi berhasil ditambahkan',
            'data' => $transaction,
        ], 201);
    }

    public function update(UpdateTransactionRequest $request, int $id): JsonResponse
    {
        $transactionModel = $this->transactionService->getById($id);
        if ($request->user()->isAdminMasjid() && $transactionModel->masjid_id !== $request->user()->masjid_id) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validated();
        if ($request->user()->isAdminMasjid()) {
            unset($validated['masjid_id']); // Block reassigning
        }

        $transaction = $this->transactionService->update($id, $validated);

        return response()->json([
            'message' => 'Transaksi berhasil diperbarui',
            'data' => $transaction,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $transaction = $this->transactionService->getById($id);
        if ($request->user()->isAdminMasjid() && $transaction->masjid_id !== $request->user()->masjid_id) {
            abort(403, 'Unauthorized action.');
        }
        
        $this->transactionService->delete($id);

        return response()->json([
            'message' => 'Transaksi berhasil dihapus',
        ]);
    }

    public function summary(Request $request): JsonResponse
    {
        $masjidId = $request->get('masjid_id');
        if ($request->user() && $request->user()->isAdminMasjid()) {
            $masjidId = $request->user()->masjid_id;
        }
        
        $summary = $this->transactionService->getSummary($masjidId);

        return response()->json(['data' => $summary]);
    }
}
