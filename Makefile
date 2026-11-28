CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -Iinclude
TARGET = space_colony
TEST_TARGET = test_engine

ENGINE_SRCS = src/game.c \
              src/resource.c \
              src/population.c \
              src/building.c \
              src/map.c \
              src/research.c \
              src/exploration.c \
              src/event.c \
              src/save.c \
              src/statistics.c \
              src/json_export.c \
              src/cli_bridge.c

SRCS = main.c $(ENGINE_SRCS)
TEST_SRCS = tests/test_engine.c $(ENGINE_SRCS)

all: $(TARGET)

$(TARGET): $(SRCS)
	$(CC) $(CFLAGS) $(SRCS) -o $(TARGET)

test: $(TEST_SRCS)
	$(CC) $(CFLAGS) $(TEST_SRCS) -o $(TEST_TARGET)
	./$(TEST_TARGET)

clean:
	rm -f $(TARGET) $(TARGET).exe $(TEST_TARGET) $(TEST_TARGET).exe *.o src/*.o

.PHONY: all test clean
