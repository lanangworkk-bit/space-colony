#ifndef SAVE_H
#define SAVE_H

#include "game.h"

#define DEFAULT_SAVE_PATH "saves/colony.dat"
#define SAVE_MAGIC 0x4E4F5637U
#define SAVE_VERSION 1

enum SaveStatus {
    SAVE_OK,
    SAVE_ERR_NULL,
    SAVE_ERR_OPEN,
    SAVE_ERR_IO,
    SAVE_ERR_INVALID_FILE,
    SAVE_ERR_VERSION
};

enum SaveStatus saveGame(const struct Game *game, const char *filepath);
enum SaveStatus loadGame(struct Game *game, const char *filepath);

#endif
