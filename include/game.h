#ifndef GAME_H
#define GAME_H

#include "config.h"

struct Resources {
    int food;
    int water;
    int oxygen;
    int energy;
    int material;
    int researchPoints;
};

enum Occupation {
    ENGINEER,
    SCIENTIST,
    FARMER,
    TECHNICIAN,
    WORKER
};

struct Population {
    int id;
    char name[50];
    int health;
    int morale;
    int productivity;
    enum Occupation occupation;
    int isAlive;
};

enum BuildingType {
    HABITAT,
    FARM,
    WATER_EXTRACTOR,
    OXYGEN_GENERATOR,
    POWER_GENERATOR,
    RESEARCH_LAB,
    MEDICAL_CENTER,
    RECREATION_CENTER
};

struct Building {
    int id;
    char name[50];
    enum BuildingType type;
    int x;
    int y;
    int level;
    int health;
    int production;
    int maintenance;
    int isActive;
};

enum TileType {
    PLAIN,
    WATER_SOURCE,
    MINERAL_DEPOSIT,
    ROCKY
};

struct Tile {
    enum TileType type;
    int buildingId;
    int isExplored;
};

enum ColonyStatus {
    STATUS_STABLE,
    STATUS_WARNING,
    STATUS_CRITICAL,
    STATUS_GAME_OVER
};

struct Technology {
    int id;
    char name[50];
    int cost;
    int prerequisiteId;
    int isUnlocked;
};

struct Game {
    int day;
    enum ColonyStatus status;
    int isRunning;

    struct Resources resources;

    struct Population colonists[MAX_POPULATION];
    int populationCount;

    struct Building buildings[MAX_BUILDINGS];
    int buildingCount;

    struct Tile map[MAP_SIZE][MAP_SIZE];

    struct Technology technologies[MAX_TECHNOLOGIES];
    int technologyCount;

    int totalDeaths;
    int totalExplorations;
    int score;
};

void initGame(struct Game *game);
void initResources(struct Resources *resources);
void initPopulation(struct Game *game);
void initMap(struct Game *game);
void printColonyStatus(const struct Game *game);

#endif
