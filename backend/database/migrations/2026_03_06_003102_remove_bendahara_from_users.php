<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('users')->where('role', 'bendahara')->delete();
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin_desa', 'admin_masjid') NOT NULL DEFAULT 'admin_masjid'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin_desa', 'admin_masjid', 'bendahara') NOT NULL DEFAULT 'bendahara'");
    }
};
