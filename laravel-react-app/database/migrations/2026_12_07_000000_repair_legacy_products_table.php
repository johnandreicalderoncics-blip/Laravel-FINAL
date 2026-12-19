<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('products')) {
            return;
        }

        $hadLegacyCategory = Schema::hasColumn('products', 'category');
        $hadLegacyImage = Schema::hasColumn('products', 'image_path');

        Schema::table('products', function (Blueprint $table) {
            if (! Schema::hasColumn('products', 'category_id')) {
                $table->unsignedBigInteger('category_id')->nullable()->after('product_id');
            }
            if (! Schema::hasColumn('products', 'reorder_level')) {
                $table->unsignedInteger('reorder_level')->default(10)->after('available_quantity');
            }
            if (! Schema::hasColumn('products', 'status')) {
                $table->enum('status', ['active', 'inactive'])->default('active');
            }
            if (! Schema::hasColumn('products', 'image') && Schema::hasColumn('products', 'image_path')) {
                $table->string('image')->nullable()->after('reorder_level');
            }
        });

        if ($hadLegacyImage) {
            DB::statement('UPDATE products SET image = image_path');
            Schema::table('products', function (Blueprint $table) {
                $table->dropColumn('image_path');
            });
        }

        if ($hadLegacyCategory) {
            DB::table('products')
                ->whereNotNull('category')
                ->update([
                    'category_id' => DB::raw(
                        '(SELECT category_id FROM categories WHERE categories.category_name = products.category)'
                    ),
                ]);

            Schema::table('products', function (Blueprint $table) {
                $table->dropColumn('category');
            });
        }

        if ($hadLegacyCategory || $hadLegacyImage) {
            Schema::table('products', function (Blueprint $table) {
                $table->index('status');
                $table->foreign('category_id')
                    ->references('category_id')
                    ->on('categories')
                    ->restrictOnDelete();
            });
        }
    }

    public function down(): void
    {
        // The repair migration preserves the normalized product schema.
    }
};
