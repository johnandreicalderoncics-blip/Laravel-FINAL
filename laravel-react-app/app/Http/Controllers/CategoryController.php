<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate(Category::rules());
        $category = Category::create($validated);

        ActivityLog::record($request->user(), "Created category {$category->category_name}");

        return back()->with('status', 'Category created.');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $validated = $request->validate(Category::rules($category->category_id));
        $category->update($validated);

        ActivityLog::record($request->user(), "Updated category {$category->category_name}");

        return back()->with('status', 'Category updated.');
    }

    public function destroy(Request $request, Category $category): RedirectResponse
    {
        if ($category->products()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'Categories that contain products cannot be deleted.',
            ]);
        }

        $name = $category->category_name;
        $category->delete();
        ActivityLog::record($request->user(), "Deleted category {$name}");

        return back()->with('status', 'Category deleted.');
    }
}
