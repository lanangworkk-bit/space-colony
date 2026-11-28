#ifndef RESOURCE_H
#define RESOURCE_H

#include "game.h"

struct ResourceShortage {
    int foodShortage;
    int waterShortage;
    int oxygenShortage;
    int energyShortage;
};

struct Resources calculateProduction(const struct Game *game);
struct Resources calculateConsumption(const struct Game *game);
struct Resources calculateMaintenance(const struct Game *game);
struct ResourceShortage updateDailyResources(struct Game *game);

#endif
