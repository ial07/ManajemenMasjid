<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MasjidController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\DashboardController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login']);

// Public dashboard
Route::get('/dashboard', [DashboardController::class, 'publicDashboard']);

// Public masjid endpoints
Route::get('/masjids', [MasjidController::class, 'index']);
Route::get('/masjids/{id}', [MasjidController::class, 'show']);

// Public categories
Route::get('/categories', [CategoryController::class, 'index']);

// Public announcements
Route::get('/announcements', [AnnouncementController::class, 'index']);

// Public reports
Route::get('/reports', [ReportController::class, 'index']);
Route::get('/reports/monthly', [ReportController::class, 'monthly']);

// Public transactions (read only)
Route::get('/transactions', [TransactionController::class, 'index']);
Route::get('/transactions/summary', [TransactionController::class, 'summary']);

/*
|--------------------------------------------------------------------------
| Authenticated API Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);

    // Masjid CRUD (admin only)
    Route::post('/masjids', [MasjidController::class, 'store']);
    Route::put('/masjids/{id}', [MasjidController::class, 'update']);
    Route::delete('/masjids/{id}', [MasjidController::class, 'destroy']);

    // Transactions CRUD
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::get('/transactions/{id}', [TransactionController::class, 'show']);
    Route::put('/transactions/{id}', [TransactionController::class, 'update']);
    Route::delete('/transactions/{id}', [TransactionController::class, 'destroy']);

    // Categories
    Route::post('/categories', [CategoryController::class, 'store']);

    // Announcements
    Route::post('/announcements', [AnnouncementController::class, 'store']);
    Route::put('/announcements/{id}', [AnnouncementController::class, 'update']);
    Route::delete('/announcements/{id}', [AnnouncementController::class, 'destroy']);

    // Reports
    Route::post('/reports/publish', [ReportController::class, 'publish']);

    // User management
    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);
});
