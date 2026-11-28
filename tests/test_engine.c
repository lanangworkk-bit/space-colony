#include <assert.h>
#include <stdio.h>
#include "game.h"
#include "resource.h"
#include "population.h"
#include "building.h"
#include "map.h"
#include "research.h"
#include "exploration.h"
#include "event.h"
#include "save.h"
#include "statistics.h"
#include "json_export.h"
#include "cli_bridge.h"

static void testInitGame(void) {
    struct Game g;
    initGame(&g);

    assert(g.day == 1);
    assert(g.status == STATUS_STABLE);
    assert(g.isRunning == 1);
    assert(g.resources.food == INITIAL_FOOD);
    assert(g.resources.water == INITIAL_WATER);
    assert(g.populationCount == STARTING_POPULATION);
    assert(g.technologyCount == 6);
    assert(g.map[4][4].type == PLAIN);
    assert(g.map[4][4].buildingId == -1);

    struct ColonyStats st = collectStatistics(&g);
    assert(st.exploredTiles == 16);
    printf("[PASS] testInitGame\n");
}

static void testResourceSimulation(void) {
    struct Game g;
    initGame(&g);

    struct Resources cons = calculateConsumption(&g);
    assert(cons.food == 20);
    assert(cons.water == 20);
    assert(cons.oxygen == 20);

    struct Resources prod = calculateProduction(&g);
    assert(prod.food == 8);
    assert(prod.material == 8);

    g.resources.food = 5;
    struct ResourceShortage sh = updateDailyResources(&g);
    assert(g.resources.food == 0);
    assert(sh.foodShortage == 1);
    assert(sh.waterShortage == 0);
    printf("[PASS] testResourceSimulation\n");
}

static void testPopulationSearchSortAndJobs(void) {
    struct Game g;
    initGame(&g);

    g.colonists[0].isAlive = 0;
    g.colonists[0].health = 0;
    g.colonists[5].health = 25;

    sortColonistsByHealth(&g);

    assert(g.colonists[0].id == 5);
    assert(g.colonists[0].health == 25);
    assert(g.colonists[g.populationCount - 1].isAlive == 0);

    int idx5 = findColonistById(&g, 5);
    assert(idx5 == 0);

    assert(assignColonistJob(&g, 5, SCIENTIST) == 1);
    assert(g.colonists[idx5].occupation == SCIENTIST);

    int deadId = g.colonists[g.populationCount - 1].id;
    assert(assignColonistJob(&g, deadId, FARMER) == 0);
    printf("[PASS] testPopulationSearchSortAndJobs\n");
}

static void testWorldSystems(void) {
    struct Game g;
    initGame(&g);

    assert(isValidCoord(4, 4) == 1);
    assert(isValidCoord(10, 0) == 0);
    assert(canBuildAt(&g, 4, 4, FARM) == 1);

    assert(buildStructure(&g, FARM, 4, 4) == 1);
    assert(g.buildingCount == 1);
    assert(g.map[4][4].buildingId == 0);
    assert(canBuildAt(&g, 4, 4, HABITAT) == 0);

    int baseProd = g.buildings[0].production;
    assert(upgradeBuilding(&g, 0) == 1);
    assert(g.buildings[0].level == 2);
    assert(g.buildings[0].production == baseProd + 8);

    g.resources.researchPoints = 100;
    assert(unlockTechnology(&g, 3) == 0);
    assert(unlockTechnology(&g, 0) == 1);
    assert(g.buildings[0].production == baseProd + 8 + 5);

    struct ExplorationResult exp = exploreTile(&g, 2, 3);
    assert(exp.success == 1);
    assert(g.map[3][2].isExplored == 1);
    assert(g.totalExplorations == 1);
    printf("[PASS] testWorldSystems\n");
}

static void testEvents(void) {
    struct Game g;
    initGame(&g);

    int beforeFood = g.resources.food;
    struct EventResult pos = applyEvent(&g, EVENT_SUPPLY_DISCOVERY);
    assert(pos.type == EVENT_SUPPLY_DISCOVERY);
    assert(g.resources.food == beforeFood + 30);

    struct EventResult fail = applyEvent(&g, EVENT_EQUIPMENT_FAILURE);
    assert(fail.type == EVENT_EQUIPMENT_FAILURE);
    assert(g.resources.energy == INITIAL_ENERGY - 15);
    printf("[PASS] testEvents\n");
}

static void testSaveAndLoadValidation(void) {
    struct Game original;
    initGame(&original);
    original.day = 12;
    original.resources.material = 777;

    const char *validPath = "saves/test_valid.dat";
    const char *corruptPath = "saves/test_corrupt.dat";

    assert(saveGame(&original, validPath) == SAVE_OK);

    struct Game loaded;
    initGame(&loaded);
    assert(loadGame(&loaded, validPath) == SAVE_OK);
    assert(loaded.day == 12);
    assert(loaded.resources.material == 777);

    FILE *bad = fopen(corruptPath, "wb");
    assert(bad != NULL);
    fwrite("BUKAN_FILE_SAVE_NOVA7", 1, 21, bad);
    fclose(bad);

    assert(loadGame(&loaded, corruptPath) == SAVE_ERR_INVALID_FILE);
    assert(loaded.day == 12);

    remove(validPath);
    remove(corruptPath);
    printf("[PASS] testSaveAndLoadValidation\n");
}

static void testJsonExport(void) {
    struct Game g;
    initGame(&g);

    const char *jsonPath = "saves/test_state.json";
    assert(exportGameJsonFile(&g, jsonPath) == 1);

    FILE *f = fopen(jsonPath, "r");
    assert(f != NULL);
    int firstChar = fgetc(f);
    assert(firstChar == '{');
    fclose(f);

    remove(jsonPath);
    printf("[PASS] testJsonExport\n");
}

static void testCliBridge(void) {
    assert(WEB_SESSION_PATH[0] != '\0');
    printf("[PASS] testCliBridge\n");
}

int main(void) {
    printf("=== RUNNING SPACE COLONY ENGINE TESTS ===\n");
    testInitGame();
    testResourceSimulation();
    testPopulationSearchSortAndJobs();
    testWorldSystems();
    testEvents();
    testSaveAndLoadValidation();
    testJsonExport();
    testCliBridge();
    printf("=== ALL TESTS PASSED SUCCESSFULLY! ===\n");
    return 0;
}
