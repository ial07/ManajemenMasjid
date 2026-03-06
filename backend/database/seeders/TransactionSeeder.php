<?php

namespace Database\Seeders;

use App\Models\Transaction;
use App\Models\Category;
use App\Models\Masjid;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class TransactionSeeder extends Seeder
{
    public function run(): void
    {
        $masjid = Masjid::first();
        $user = User::where('role', 'admin_masjid')->first();

        if (!$masjid || !$user) return;

        $incomeCategories = Category::where('type', 'income')->get();
        $expenseCategories = Category::where('type', 'expense')->get();

        // Generate 6 months of sample data
        for ($m = 1; $m <= 6; $m++) {
            $date = Carbon::create(2026, $m, 1);

            // Weekly income (Jumat)
            for ($w = 0; $w < 4; $w++) {
                $jumatDate = $date->copy()->addWeeks($w)->next(Carbon::FRIDAY);
                if ($jumatDate->month != $m) continue;

                Transaction::create([
                    'masjid_id' => $masjid->id,
                    'category_id' => $incomeCategories->where('name', 'Infaq Jumat')->first()->id,
                    'amount' => rand(500000, 2000000),
                    'transaction_type' => 'income',
                    'payment_method' => 'tunai',
                    'description' => 'Infaq sholat Jumat minggu ke-' . ($w + 1),
                    'created_by' => $user->id,
                    'transaction_date' => $jumatDate->toDateString(),
                ]);
            }

            // Daily infaq (aggregated weekly)
            Transaction::create([
                'masjid_id' => $masjid->id,
                'category_id' => $incomeCategories->where('name', 'Infaq Harian')->first()->id,
                'amount' => rand(200000, 800000),
                'transaction_type' => 'income',
                'payment_method' => 'tunai',
                'description' => 'Rekap infaq harian bulan ' . $date->translatedFormat('F'),
                'created_by' => $user->id,
                'transaction_date' => $date->copy()->endOfMonth()->toDateString(),
            ]);

            // Monthly expenses
            Transaction::create([
                'masjid_id' => $masjid->id,
                'category_id' => $expenseCategories->where('name', 'Listrik & Air')->first()->id,
                'amount' => rand(300000, 600000),
                'transaction_type' => 'expense',
                'payment_method' => 'transfer',
                'description' => 'Pembayaran listrik & air bulan ' . $date->translatedFormat('F'),
                'created_by' => $user->id,
                'transaction_date' => $date->copy()->day(10)->toDateString(),
            ]);

            Transaction::create([
                'masjid_id' => $masjid->id,
                'category_id' => $expenseCategories->where('name', 'Kebersihan')->first()->id,
                'amount' => rand(200000, 400000),
                'transaction_type' => 'expense',
                'payment_method' => 'tunai',
                'description' => 'Biaya kebersihan masjid bulan ' . $date->translatedFormat('F'),
                'created_by' => $user->id,
                'transaction_date' => $date->copy()->day(15)->toDateString(),
            ]);

            if ($m % 2 == 0) {
                Transaction::create([
                    'masjid_id' => $masjid->id,
                    'category_id' => $expenseCategories->where('name', 'Honorarium Imam/Khotib')->first()->id,
                    'amount' => rand(500000, 1000000),
                    'transaction_type' => 'expense',
                    'payment_method' => 'transfer',
                    'description' => 'Honorarium imam & khotib',
                    'created_by' => $user->id,
                    'transaction_date' => $date->copy()->day(25)->toDateString(),
                ]);
            }
        }
    }
}
