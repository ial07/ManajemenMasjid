<?php

namespace App\Repositories;

use App\Models\Masjid;
use Illuminate\Database\Eloquent\Collection;

class MasjidRepository
{
    public function all(): Collection
    {
        return Masjid::all();
    }

    public function find(int $id): ?Masjid
    {
        return Masjid::find($id);
    }

    public function findOrFail(int $id): Masjid
    {
        return Masjid::findOrFail($id);
    }

    public function create(array $data): Masjid
    {
        return Masjid::create($data);
    }

    public function update(Masjid $masjid, array $data): Masjid
    {
        $masjid->update($data);
        return $masjid->fresh();
    }

    public function delete(Masjid $masjid): bool
    {
        return $masjid->delete();
    }
}
