#ifndef MAP_H
#define MAP_H

#include "game.h"

int isValidCoord(int x, int y);
int canBuildAt(const struct Game *game, int x, int y, enum BuildingType type);
void printColonyMap(const struct Game *game);

#endif
