<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Masjid;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\Announcement;
use App\Models\ActivityLog;
use Carbon\Carbon;
use Faker\Factory as Faker;

class RealisticDataSeeder extends Seeder
{
    public function run()
    {
        $faker = Faker::create('id_ID');
        
        // 1. Ensure minimal records exist
        $adminDesaUser = User::where('role', 'admin_desa')->first();
        if (!$adminDesaUser) {
            $this->command->warn('No admin_desa found. Please ensure users exist first.');
            return;
        }

        $allMasjids = Masjid::all();
        if ($allMasjids->isEmpty()) {
            $this->command->warn('No Masjids found. Please ensure masjids exist first.');
            return;
        }
        
        $masjidUtama = $allMasjids->where('type', 'masjid')->first() ?? $allMasjids->first();
        $musholas = $allMasjids->where('type', 'mushola');

        // Prepare users array for randomness
        $userIds = User::pluck('id')->toArray();

        // 2. Setup Realistic Categories (Income)
        $incomeCategories = [
            'Infaq Harian' => Category::firstOrCreate(['name' => 'Infaq Harian', 'type' => 'income']),
            'Infaq Jumat' => Category::firstOrCreate(['name' => 'Infaq Jumat', 'type' => 'income']),
            'Pembangunan' => Category::firstOrCreate(['name' => 'Pembangunan', 'type' => 'income']),
            'Santunan Yatim' => Category::firstOrCreate(['name' => 'Santunan Yatim', 'type' => 'income']),
            'Kegiatan Ramadhan' => Category::firstOrCreate(['name' => 'Kegiatan Ramadhan', 'type' => 'income']),
        ];

        // 3. Setup Realistic Categories (Expense)
        $expenseCategories = [
            'Listrik' => Category::firstOrCreate(['name' => 'Listrik', 'type' => 'expense']),
            'Air' => Category::firstOrCreate(['name' => 'Air', 'type' => 'expense']),
            'Kebersihan' => Category::firstOrCreate(['name' => 'Kebersihan', 'type' => 'expense']),
            'Perbaikan Bangunan' => Category::firstOrCreate(['name' => 'Perbaikan Bangunan', 'type' => 'expense']),
            'Kegiatan Pengajian' => Category::firstOrCreate(['name' => 'Kegiatan Pengajian', 'type' => 'expense']),
            'Konsumsi Kegiatan' => Category::firstOrCreate(['name' => 'Konsumsi Kegiatan', 'type' => 'expense']),
        ];

        $this->command->info('Categories checked and created.');

        // Generate Dates for the last 60 days
        $startDate = Carbon::now()->subDays(60);
        $endDate = Carbon::now();
        
        // 4. GENERATE INCOME TRANSACTIONS (Target: ~200)
        // Infaq Harian (Random daily donations, 5k-200k, any location)
        $transactions = [];
        $createdAtTime = Carbon::now();

        for ($i = 0; $i < 120; $i++) {
            $randomDate = Carbon::createFromTimestamp(rand($startDate->timestamp, $endDate->timestamp));
            $randomMasjid = $allMasjids->random();
            $transactions[] = [
                'masjid_id' => $randomMasjid->id,
                'category_id' => $incomeCategories['Infaq Harian']->id,
                'amount' => $faker->numberBetween(1, 40) * 5000, // 5k to 200k
                'transaction_type' => 'income',
                'description' => 'Infaq harian jamaah ' . $randomMasjid->name,
                'created_by' => $faker->randomElement($userIds),
                'transaction_date' => $randomDate->format('Y-m-d'),
                'created_at' => $randomDate,
                'updated_at' => $randomDate,
            ];
        }

        // Infaq Jumat (Every Friday for Masjid Utama, 500k-3M)
        $fridays = [];
        $currentDate = clone $startDate;
        while ($currentDate <= $endDate) {
            if ($currentDate->isFriday()) {
                $fridays[] = clone $currentDate;
            }
            $currentDate->addDay();
        }

        foreach ($fridays as $friday) {
            $transactions[] = [
                'masjid_id' => $masjidUtama->id,
                'category_id' => $incomeCategories['Infaq Jumat']->id,
                'amount' => $faker->numberBetween(10, 60) * 50000, // 500k to 3M
                'transaction_type' => 'income',
                'description' => 'Kotak amal jumat',
                'created_by' => $faker->randomElement($userIds),
                'transaction_date' => $friday->format('Y-m-d'),
                'created_at' => $friday,
                'updated_at' => $friday,
            ];
        }

        // Donasi Khusus (Random, higher amounts)
        $specialCategories = [$incomeCategories['Pembangunan']->id, $incomeCategories['Santunan Yatim']->id, $incomeCategories['Kegiatan Ramadhan']->id];
        for ($i = 0; $i < 40; $i++) {
            $randomDate = Carbon::createFromTimestamp(rand($startDate->timestamp, $endDate->timestamp));
            $transactions[] = [
                'masjid_id' => $allMasjids->random()->id,
                'category_id' => $faker->randomElement($specialCategories),
                'amount' => $faker->numberBetween(5, 50) * 100000, // 500k to 5M
                'transaction_type' => 'income',
                'description' => 'Donasi khusus via transfer/tunai jamaah',
                'created_by' => $faker->randomElement($userIds),
                'transaction_date' => $randomDate->format('Y-m-d'),
                'created_at' => $randomDate,
                'updated_at' => $randomDate,
            ];
        }

        // 5. GENERATE EXPENSES (Target: ~120)
        // Amount: 50k - 1.5M, 2-5 expenses per week per location. We will just generate randomly.
        $expenseCategoriesIds = array_map(fn($c) => $c->id, array_values($expenseCategories));
        for ($i = 0; $i < 120; $i++) {
            $randomDate = Carbon::createFromTimestamp(rand($startDate->timestamp, $endDate->timestamp));
            $catId = $faker->randomElement($expenseCategoriesIds);
            
            // Generate description based on category
            $desc = 'Pengeluaran operasional';
            if ($catId === $expenseCategories['Listrik']->id) $desc = 'Pembayaran tagihan listrik bulan ' . $randomDate->format('F Y');
            if ($catId === $expenseCategories['Air']->id) $desc = 'Pembayaran PDAM / Air Bersih';
            if ($catId === $expenseCategories['Kebersihan']->id) $desc = 'Pembelian alat kebersihan dan operasional marbot';
            if ($catId === $expenseCategories['Perbaikan Bangunan']->id) $desc = 'Perbaikan keran wudhu dan atap bocor';
            if ($catId === $expenseCategories['Kegiatan Pengajian']->id) $desc = 'Bisarah ustad dan operasional pengajian rutin';
            if ($catId === $expenseCategories['Konsumsi Kegiatan']->id) $desc = 'Snack dan minuman untuk jamaah pengajian';

            $transactions[] = [
                'masjid_id' => $allMasjids->random()->id,
                'category_id' => $catId,
                'amount' => $faker->numberBetween(1, 30) * 50000, // 50k to 1.5M
                'transaction_type' => 'expense',
                'description' => $desc,
                'created_by' => $faker->randomElement($userIds),
                'transaction_date' => $randomDate->format('Y-m-d'),
                'created_at' => $randomDate,
                'updated_at' => $randomDate,
            ];
        }

        // Batch insert transactions
        $chunks = array_chunk($transactions, 100);
        foreach ($chunks as $chunk) {
            Transaction::insert($chunk);
        }
        $this->command->info(count($transactions) . ' Transactions generated.');

        // 6. GENERATE ANNOUNCEMENTS (Target: 20)
        $announcementTopics = [
            ['title' => 'Laporan Keuangan Minggu Ini', 'content' => 'Berikut kami lampirkan rekapitulasi infaq dan pengeluaran selama satu minggu terakhir. Alhamdulillah saldo kas bertambah untuk persiapan program bulan depan.'],
            ['title' => 'Jadwal Pengajian Rutin', 'content' => 'Hadirilah pengajian rutin setiap bada Maghrib untuk mendalami fiqh dan aqidah bersama ustad setempat. Diadakan di ruang utama masjid.'],
            ['title' => 'Kerja Bakti Gotong Royong', 'content' => 'Mengundang bapak/ibu sekalian untuk mengikuti kerja bakti pembersihan lingkungan sekitar tempat ibadah pada hari Minggu pagi pukul 07:00 WIB.'],
            ['title' => 'Laporan Progres Pembangunan', 'content' => 'Progres pembangunan area tempat wudhu telah mencapai 80%. Kami mengucapkan terima kasih kepada donatur yang telah berpartisipasi.'],
            ['title' => 'Penerimaan Santunan Yatim', 'content' => 'Kami membuka pendaftaran penerima santunan anak yatim untuk periode bulan ini. Harap menghubungi ta\'mir masjid terdekat.']
        ];

        $announcements = [];
        for ($i = 0; $i < 20; $i++) {
            $randomDate = Carbon::createFromTimestamp(rand($startDate->timestamp, $endDate->timestamp));
            $topic = $faker->randomElement($announcementTopics);
            $announcements[] = [
                'masjid_id' => $allMasjids->random()->id,
                'title' => $topic['title'] . ' - ' . $randomDate->format('d M'),
                'content' => $topic['content'],
                'publish_date' => $randomDate->format('Y-m-d'),
                'created_by' => $faker->randomElement($userIds),
                'created_at' => $randomDate,
                'updated_at' => $randomDate,
            ];
        }
        Announcement::insert($announcements);
        $this->command->info(count($announcements) . ' Announcements generated.');

        // 7. GENERATE ACTIVITY LOGS (Target: 300)
        $actions = [
            ['action' => 'Menambah transaksi infaq', 'module' => 'transaction'],
            ['action' => 'Mengedit laporan keuangan', 'module' => 'transaction'],
            ['action' => 'Membuat catatan pengeluaran operasional', 'module' => 'transaction'],
            ['action' => 'Menghapus data transaksi (Void)', 'module' => 'transaction'],
            ['action' => 'Menerbitkan pengumuman baru', 'module' => 'announcement'],
            ['action' => 'Memperbarui profil masjid', 'module' => 'masjid'],
        ];

        $logs = [];
        for ($i = 0; $i < 300; $i++) {
            $randomDate = Carbon::createFromTimestamp(rand($startDate->timestamp, $endDate->timestamp));
            $act = $faker->randomElement($actions);
            $logs[] = [
                'user_id' => $faker->randomElement($userIds),
                'action' => $act['action'],
                'module' => $act['module'],
                'created_at' => $randomDate,
                'updated_at' => $randomDate,
            ];
        }
        
        $logChunks = array_chunk($logs, 100);
        foreach ($logChunks as $chunk) {
            ActivityLog::insert($chunk);
        }
        $this->command->info(count($logs) . ' Activity Logs generated.');
        $this->command->info('Data restoration via seeder completed successfully.');
    }
}
