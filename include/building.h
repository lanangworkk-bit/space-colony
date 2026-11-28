#ifndef BUILDING_H
#define BUILDING_H

#include "game.h"

int getBuildingCost(enum BuildingType type);
int buildStructure(struct Game *game, enum BuildingType type, int x, int y);
int upgradeBuilding(struct Game *game, int buildingId);
int repairBuilding(struct Game *game, int buildingId);
int toggleBuildingActive(struct Game *game, int buildingId);
void printBuildingList(const struct Game *game);

#endif
