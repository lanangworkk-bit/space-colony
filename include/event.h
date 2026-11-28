#ifndef EVENT_H
#define EVENT_H

#include "game.h"

enum EventType {
    EVENT_NONE,
    EVENT_SOLAR_STORM,
    EVENT_METEOR_SHOWER,
    EVENT_EQUIPMENT_FAILURE,
    EVENT_RESOURCE_DISCOVERY,
    EVENT_DISEASE_OUTBREAK,
    EVENT_SUPPLY_DISCOVERY
};

struct EventResult {
    enum EventType type;
    char title[50];
    char description[150];
};

struct EventResult applyEvent(struct Game *game, enum EventType type);
struct EventResult triggerDailyEvent(struct Game *game);

#endif
