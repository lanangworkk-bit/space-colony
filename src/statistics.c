#include <stdio.h>
#include "statistics.h"
#include "population.h"

int calculateColonyScore(const struct Game *game) {
    if (game == NULL) {
        return 0;
    }

    int alive = countAliveColonists(game);
    int activeBuildings = 0;
    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].isActive && game->buildings[i].health > 0) {
            activeBuildings++;
        }
    }

    int unlockedTechs = 0;
    for (int i = 0; i < game->technologyCount; i++) {
        if (game->technologies[i].isUnlocked) {
            unlockedTechs++;
        }
    }

    int exploredTiles = 0;
    for (int y = 0; y < MAP_SIZE; y++) {
        for (int x = 0; x < MAP_SIZE; x++) {
            if (game->map[y][x].isExplored) {
                exploredTiles++;
            }
        }
    }

    int score = (game->day * 25) +
                (alive * 50) +
                (activeBuildings * 40) +
                (unlockedTechs * 75) +
                (exploredTiles * 5) -
                (game->totalDeaths * 30);

    if (score < 0) {
        score = 0;
    }

    return score;
}

struct ColonyStats collectStatistics(const struct Game *game) {
    struct ColonyStats stats = {0};
    if (game == NULL) {
        return stats;
    }

    stats.daysSurvived = game->day;
    stats.alivePopulation = countAliveColonists(game);
    stats.totalDeaths = game->totalDeaths;
    stats.totalBuildings = game->buildingCount;
    stats.totalExplorations = game->totalExplorations;

    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].isActive && game->buildings[i].health > 0) {
            stats.activeBuildings++;
        }
    }

    for (int i = 0; i < game->technologyCount; i++) {
        if (game->technologies[i].isUnlocked) {
            stats.unlockedTechnologies++;
        }
    }

    for (int y = 0; y < MAP_SIZE; y++) {
        for (int x = 0; x < MAP_SIZE; x++) {
            if (game->map[y][x].isExplored) {
                stats.exploredTiles++;
            }
        }
    }

    stats.score = calculateColonyScore(game);
    return stats;
}

void printStatistics(const struct Game *game) {
    if (game == NULL) {
        return;
    }

    struct ColonyStats stats = collectStatistics(game);

    printf("\n====== NOVA-7 COLONY STATISTICS ======\n");
    printf("Days Survived       : %d\n", stats.daysSurvived);
    printf("Alive Population    : %d / %d\n", stats.alivePopulation, game->populationCount);
    printf("Total Deaths        : %d\n", stats.totalDeaths);
    printf("Buildings (Active)  : %d active / %d total\n", stats.activeBuildings, stats.totalBuildings);
    printf("Map Explored        : %d / %d tiles\n", stats.exploredTiles, MAP_SIZE * MAP_SIZE);
    printf("Expeditions Sent    : %d\n", stats.totalExplorations);
    printf("Techs Unlocked      : %d / %d\n", stats.unlockedTechnologies, game->technologyCount);
    printf("--------------------------------------\n");
    printf("COLONY SCORE        : %d pts\n", stats.score);
    printf("======================================\n");
}
