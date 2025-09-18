<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up()
    {
        Schema::create('forum_comment_likes', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('forum_comment_id');
            $table->unsignedBigInteger('user_id');
            $table->timestamps();

            $table->foreign('forum_comment_id')->references('id')->on('forum_comments')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');

            $table->unique(['forum_comment_id', 'user_id']); // one like per user per comment
        });
    }

    public function down()
    {
        Schema::dropIfExists('forum_comment_likes');
    }
};
