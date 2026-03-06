<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            // Income categories
            ['name' => 'Infaq Jumat', 'type' => 'income'],
            ['name' => 'Infaq Harian', 'type' => 'income'],
            ['name' => 'Infaq Ramadhan', 'type' => 'income'],
            ['name' => 'Zakat', 'type' => 'income'],
            ['name' => 'Sedekah', 'type' => 'income'],
            ['name' => 'Donasi Pembangunan', 'type' => 'income'],
            ['name' => 'Lainnya (Pemasukan)', 'type' => 'income'],

            // Expense categories
            ['name' => 'Listrik & Air', 'type' => 'expense'],
            ['name' => 'Kebersihan', 'type' => 'expense'],
            ['name' => 'Pembangunan', 'type' => 'expense'],
            ['name' => 'Honorarium Imam/Khotib', 'type' => 'expense'],
            ['name' => 'Kegiatan Pengajian', 'type' => 'expense'],
            ['name' => 'Peralatan Masjid', 'type' => 'expense'],
            ['name' => 'Lainnya (Pengeluaran)', 'type' => 'expense'],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate($category);
        }
    }
}
