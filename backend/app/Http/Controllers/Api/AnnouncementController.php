<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $masjidId = $request->masjid_id;
        if ($request->user() && $request->user()->isAdminMasjid()) {
            $masjidId = $request->user()->masjid_id;
        }

        $announcements = Announcement::with(['masjid', 'creator'])
            ->when($masjidId, fn($q) => $q->where('masjid_id', $masjidId))
            ->orderByDesc('publish_date')
            ->paginate($request->get('per_page', 15));

        return response()->json($announcements);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'masjid_id' => 'nullable|exists:masjids,id',
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'publish_date' => 'required|date',
        ]);

        if ($request->user()->isAdminMasjid()) {
            $validated['masjid_id'] = $request->user()->masjid_id;
        }

        $validated['created_by'] = $request->user()->id;

        $announcement = Announcement::create($validated);

        return response()->json([
            'message' => 'Pengumuman berhasil ditambahkan',
            'data' => $announcement->load(['masjid', 'creator']),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);
        
        if ($request->user()->isAdminMasjid() && $announcement->masjid_id !== $request->user()->masjid_id) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'publish_date' => 'sometimes|date',
        ]);

        $announcement->update($validated);

        return response()->json([
            'message' => 'Pengumuman berhasil diperbarui',
            'data' => $announcement->fresh(['masjid', 'creator']),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);
        
        if ($request->user()->isAdminMasjid() && $announcement->masjid_id !== $request->user()->masjid_id) {
            abort(403, 'Unauthorized action.');
        }
        
        $announcement->delete();

        return response()->json([
            'message' => 'Pengumuman berhasil dihapus',
        ]);
    }
}
