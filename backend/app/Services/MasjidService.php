<?php

namespace App\Services;

use App\Models\Masjid;
use App\Repositories\MasjidRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Storage;

class MasjidService
{
    public function __construct(
        private MasjidRepository $repository
    ) {}

    public function getAll(): Collection
    {
        return $this->repository->all();
    }

    public function getById(int $id): Masjid
    {
        return $this->repository->findOrFail($id);
    }

    public function create(array $data): Masjid
    {
        if (isset($data['image']) && $data['image']) {
            $data['image'] = $data['image']->store('masjid-images', 'public');
        }
        return $this->repository->create($data);
    }

    public function update(int $id, array $data): Masjid
    {
        $masjid = $this->repository->findOrFail($id);

        if (isset($data['image']) && $data['image']) {
            if ($masjid->image) {
                Storage::disk('public')->delete($masjid->image);
            }
            $data['image'] = $data['image']->store('masjid-images', 'public');
        }

        return $this->repository->update($masjid, $data);
    }

    public function delete(int $id): bool
    {
        $masjid = $this->repository->findOrFail($id);
        if ($masjid->image) {
            Storage::disk('public')->delete($masjid->image);
        }
        return $this->repository->delete($masjid);
    }
}
