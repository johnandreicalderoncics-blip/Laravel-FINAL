<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * @var array<string, array<string, string>>
     */
    private array $constraints = [
        'products' => [
            'chk_products_available_quantity' => 'available_quantity >= 0',
            'chk_products_reorder_level' => 'reorder_level >= 0',
        ],
        'inventories' => [
            'chk_inventories_quantity_in_stock' => 'quantity_in_stock >= 0',
        ],
    ];

    public function up(): void
    {
        if (! $this->supportsCheckConstraints()) {
            return;
        }

        foreach ($this->constraints as $table => $checks) {
            foreach ($checks as $name => $expression) {
                DB::statement("ALTER TABLE {$table} ADD CONSTRAINT {$name} CHECK ({$expression})");
            }
        }
    }

    public function down(): void
    {
        if (! $this->supportsCheckConstraints()) {
            return;
        }

        foreach ($this->constraints as $table => $checks) {
            foreach (array_keys($checks) as $name) {
                DB::statement("ALTER TABLE {$table} DROP CONSTRAINT {$name}");
            }
        }
    }

    private function supportsCheckConstraints(): bool
    {
        return in_array(DB::getDriverName(), ['mysql', 'mariadb', 'pgsql'], true);
    }
};
