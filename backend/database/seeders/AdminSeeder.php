<?php

namespace Database\Seeders;

use App\Models\Masjid;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Create a default masjid
        $masjid = Masjid::firstOrCreate(
            ['name' => 'Masjid Jami Al-Ikhlas'],
            [
                'type' => 'masjid',
                'address' => 'Jl. Raya Desa No. 1, Kecamatan Contoh',
                'description' => 'Masjid utama desa yang menjadi pusat kegiatan keagamaan masyarakat.',
            ]
        );

        $masjid2 = Masjid::firstOrCreate(
            ['name' => 'Mushola Al-Hidayah'],
            [
                'type' => 'mushola',
                'address' => 'Gang Mawar No. 5, RT 03/RW 02',
                'description' => 'Mushola lingkungan yang melayani jamaah sekitar.',
            ]
        );

        // Create admin desa
        User::firstOrCreate(
            ['email' => 'admin@desa.com'],
            [
                'name' => 'Admin Desa',
                'password' => Hash::make('password'),
                'role' => 'admin_desa',
                'masjid_id' => null,
            ]
        );

        // Create admin masjid
        User::firstOrCreate(
            ['email' => 'admin@masjid.com'],
            [
                'name' => 'Admin Masjid Al-Ikhlas',
                'password' => Hash::make('password'),
                'role' => 'admin_masjid',
                'masjid_id' => $masjid->id,
            ]
        );


    }
}
