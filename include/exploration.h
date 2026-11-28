#ifndef EXPLORATION_H
#define EXPLORATION_H

#include "game.h"

struct ExplorationResult {
    int success;
    char message[150];
};

struct ExplorationResult exploreTile(struct Game *game, int x, int y);

#endif
