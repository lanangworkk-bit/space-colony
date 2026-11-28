#include <stddef.h>
#include "resource.h"

struct Resources calculateProduction(const struct Game *game) {
    struct Resources production = {0};
    if (game == NULL) {
        return production;
    }

    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].isActive && game->buildings[i].health > 0) {
            int output = game->buildings[i].production;
            switch (game->buildings[i].type) {
                case FARM:
                    production.food += output;
                    break;
                case WATER_EXTRACTOR:
                    production.water += output;
                    break;
                case OXYGEN_GENERATOR:
                    production.oxygen += output;
                    break;
                case POWER_GENERATOR:
                    production.energy += output;
                    break;
                case RESEARCH_LAB:
                    production.researchPoints += output;
                    break;
                default:
                    break;
            }
        }
    }

    for (int i = 0; i < game->populationCount; i++) {
        if (game->colonists[i].isAlive) {
            int workOutput = game->colonists[i].productivity / 50;
            switch (game->colonists[i].occupation) {
                case FARMER:
                    production.food += workOutput;
                    break;
                case TECHNICIAN:
                    production.water += workOutput;
                    production.oxygen += workOutput;
                    break;
                case ENGINEER:
                    production.energy += workOutput;
                    break;
                case SCIENTIST:
                    production.researchPoints += workOutput;
                    break;
                case WORKER:
                    production.material += workOutput;
                    break;
            }
        }
    }

    return production;
}

struct Resources calculateConsumption(const struct Game *game) {
    struct Resources consumption = {0};
    if (game == NULL) {
        return consumption;
    }

    int aliveCount = 0;
    for (int i = 0; i < game->populationCount; i++) {
        if (game->colonists[i].isAlive) {
            aliveCount++;
        }
    }

    consumption.food = aliveCount * FOOD_PER_COLONIST;
    consumption.water = aliveCount * WATER_PER_COLONIST;
    consumption.oxygen = aliveCount * OXYGEN_PER_COLONIST;

    return consumption;
}

struct Resources calculateMaintenance(const struct Game *game) {
    struct Resources maintenance = {0};
    if (game == NULL) {
        return maintenance;
    }

    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].isActive && game->buildings[i].health > 0) {
            if (game->buildings[i].type == POWER_GENERATOR) {
                maintenance.material += game->buildings[i].maintenance;
            } else {
                maintenance.energy += game->buildings[i].maintenance;
            }
        }
    }

    return maintenance;
}

struct ResourceShortage updateDailyResources(struct Game *game) {
    struct ResourceShortage shortage = {0};
    if (game == NULL) {
        return shortage;
    }

    struct Resources prod = calculateProduction(game);
    struct Resources cons = calculateConsumption(game);
    struct Resources maint = calculateMaintenance(game);

    game->resources.food += prod.food - cons.food;
    game->resources.water += prod.water - cons.water;
    game->resources.oxygen += prod.oxygen - cons.oxygen;
    game->resources.energy += prod.energy - maint.energy;
    game->resources.material += prod.material - maint.material;
    game->resources.researchPoints += prod.researchPoints;

    if (game->resources.food < 0) {
        game->resources.food = 0;
        shortage.foodShortage = 1;
    }
    if (game->resources.water < 0) {
        game->resources.water = 0;
        shortage.waterShortage = 1;
    }
    if (game->resources.oxygen < 0) {
        game->resources.oxygen = 0;
        shortage.oxygenShortage = 1;
    }
    if (game->resources.energy < 0) {
        game->resources.energy = 0;
        shortage.energyShortage = 1;
    }
    if (game->resources.material < 0) {
        game->resources.material = 0;
    }
    if (game->resources.researchPoints < 0) {
        game->resources.researchPoints = 0;
    }

    return shortage;
}
