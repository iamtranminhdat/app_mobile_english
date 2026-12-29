<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LearningLevel extends Model
{
    protected $fillable = ['code', 'name', 'sort_order'];
}
