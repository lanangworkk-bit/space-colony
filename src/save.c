#include <stdio.h>
#include <stdint.h>
#include "save.h"

struct SaveFileHeader {
    uint32_t magic;
    uint32_t version;
    uint32_t dataSize;
};

enum SaveStatus saveGame(const struct Game *game, const char *filepath) {
    if (game == NULL || filepath == NULL || filepath[0] == '\0') {
        return SAVE_ERR_NULL;
    }

    FILE *file = fopen(filepath, "wb");
    if (file == NULL) {
        return SAVE_ERR_OPEN;
    }

    struct SaveFileHeader header;
    header.magic = SAVE_MAGIC;
    header.version = SAVE_VERSION;
    header.dataSize = (uint32_t)sizeof(struct Game);

    if (fwrite(&header, sizeof(struct SaveFileHeader), 1, file) != 1) {
        fclose(file);
        return SAVE_ERR_IO;
    }

    if (fwrite(game, sizeof(struct Game), 1, file) != 1) {
        fclose(file);
        return SAVE_ERR_IO;
    }

    if (fclose(file) != 0) {
        return SAVE_ERR_IO;
    }

    return SAVE_OK;
}

enum SaveStatus loadGame(struct Game *game, const char *filepath) {
    if (game == NULL || filepath == NULL || filepath[0] == '\0') {
        return SAVE_ERR_NULL;
    }

    FILE *file = fopen(filepath, "rb");
    if (file == NULL) {
        return SAVE_ERR_OPEN;
    }

    struct SaveFileHeader header = {0};
    if (fread(&header, sizeof(struct SaveFileHeader), 1, file) != 1) {
        fclose(file);
        return SAVE_ERR_INVALID_FILE;
    }

    if (header.magic != SAVE_MAGIC) {
        fclose(file);
        return SAVE_ERR_INVALID_FILE;
    }

    if (header.version != SAVE_VERSION || header.dataSize != (uint32_t)sizeof(struct Game)) {
        fclose(file);
        return SAVE_ERR_VERSION;
    }

    struct Game temp;
    if (fread(&temp, sizeof(struct Game), 1, file) != 1) {
        fclose(file);
        return SAVE_ERR_IO;
    }

    fclose(file);

    if (temp.day < 1 ||
        temp.populationCount < 0 || temp.populationCount > MAX_POPULATION ||
        temp.buildingCount < 0 || temp.buildingCount > MAX_BUILDINGS ||
        temp.technologyCount < 0 || temp.technologyCount > MAX_TECHNOLOGIES) {
        return SAVE_ERR_INVALID_FILE;
    }

    *game = temp;
    return SAVE_OK;
}
