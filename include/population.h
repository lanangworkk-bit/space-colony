#ifndef POPULATION_H
#define POPULATION_H

#include "game.h"
#include "resource.h"

int countAliveColonists(const struct Game *game);
int findColonistById(const struct Game *game, int colonistId);
int assignColonistJob(struct Game *game, int colonistId, enum Occupation newJob);
void sortColonistsByHealth(struct Game *game);
void updateDailyPopulation(struct Game *game, struct ResourceShortage shortage);

#endif
