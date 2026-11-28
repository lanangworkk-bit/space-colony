#ifndef STATISTICS_H
#define STATISTICS_H

#include "game.h"

struct ColonyStats {
    int daysSurvived;
    int alivePopulation;
    int totalDeaths;
    int activeBuildings;
    int totalBuildings;
    int exploredTiles;
    int totalExplorations;
    int unlockedTechnologies;
    int score;
};

int calculateColonyScore(const struct Game *game);
struct ColonyStats collectStatistics(const struct Game *game);
void printStatistics(const struct Game *game);

#endif
