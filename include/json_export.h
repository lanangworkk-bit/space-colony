#ifndef JSON_EXPORT_H
#define JSON_EXPORT_H

#include <stdio.h>
#include "game.h"

#define DEFAULT_JSON_STATE_PATH "saves/colony_state.json"

int writeGameJson(const struct Game *game, FILE *out);
int exportGameJsonFile(const struct Game *game, const char *filepath);

#endif
