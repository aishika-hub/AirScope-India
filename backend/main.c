#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define LINE_SIZE 4096
#define MAX_STATIONS 6000

typedef struct {
    char city[128];
    char station[256];
    char last_update[64];
    double pm25, pm10, no2, so2, co, o3;
} Reading;

static double number_or_missing(const char *s) {
    char *end = NULL;
    double v;
    if (!s || !*s || strcmp(s, "NA") == 0 || strcmp(s, "null") == 0) return -1.0;
    v = strtod(s, &end);
    if (end == s || v != v || v > 1e100 || v < -1e100) return -1.0;
    return v;
}

static void clean_field(char *s) {
    size_t i, j = 0;
    for (i = 0; s[i] && j < 250; i++) {
        unsigned char c = (unsigned char)s[i];
        if (c == '"' || c == '\r' || c == '\n') continue;
        s[j++] = (char)c;
    }
    s[j] = '\0';
}

static void json_string(const char *s) {
    putchar('"');
    for (; *s; s++) {
        unsigned char c = (unsigned char)*s;
        if (c == '"' || c == '\\') { putchar('\\'); putchar(c); }
        else if (c >= 32) putchar(c);
    }
    putchar('"');
}

static void json_number(double v) {
    if (v < 0) printf("null");
    else printf("%.2f", v);
}

int main(int argc, char **argv) {
    FILE *fp;
    char line[LINE_SIZE];
    Reading *items;
    int count = 0, city_count = 0, i, j, pollutant_values = 0;
    double sum25 = 0, sum10 = 0;
    int n25 = 0, n10 = 0;
    char cities[MAX_STATIONS][128];

    if (argc < 2) {
        fprintf(stderr, "Usage: air_quality.exe path_to_csv\n");
        return 1;
    }
    fp = fopen(argv[1], "r");
    if (!fp) {
        fprintf(stderr, "Could not open prepared CSV file.\n");
        return 1;
    }

    items = (Reading *)calloc(MAX_STATIONS, sizeof(Reading));
    if (!items) {
        fclose(fp);
        fprintf(stderr, "Not enough memory.\n");
        return 1;
    }

    if (!fgets(line, sizeof(line), fp)) {
        fclose(fp); free(items);
        fprintf(stderr, "CSV file is empty.\n");
        return 1;
    }

    while (fgets(line, sizeof(line), fp) && count < MAX_STATIONS) {
        char *fields[9];
        char *tok;
        int k = 0;
        line[strcspn(line, "\r\n")] = '\0';
        tok = strtok(line, ",");
        while (tok && k < 9) {
            fields[k++] = tok;
            tok = strtok(NULL, ",");
        }
        if (k < 9) continue;

        clean_field(fields[0]);
        clean_field(fields[1]);
        clean_field(fields[2]);
        if (!fields[0][0]) continue;

        strncpy(items[count].city, fields[0], sizeof(items[count].city)-1);
        strncpy(items[count].station, fields[1], sizeof(items[count].station)-1);
        strncpy(items[count].last_update, fields[2], sizeof(items[count].last_update)-1);
        items[count].pm25 = number_or_missing(fields[3]);
        items[count].pm10 = number_or_missing(fields[4]);
        items[count].no2  = number_or_missing(fields[5]);
        items[count].so2  = number_or_missing(fields[6]);
        items[count].co   = number_or_missing(fields[7]);
        items[count].o3   = number_or_missing(fields[8]);

        if (items[count].pm25 >= 0) { sum25 += items[count].pm25; n25++; pollutant_values++; }
        if (items[count].pm10 >= 0) { sum10 += items[count].pm10; n10++; pollutant_values++; }
        if (items[count].no2 >= 0) pollutant_values++;
        if (items[count].so2 >= 0) pollutant_values++;
        if (items[count].co >= 0) pollutant_values++;
        if (items[count].o3 >= 0) pollutant_values++;

        for (j = 0; j < city_count; j++)
            if (strcmp(cities[j], items[count].city) == 0) break;
        if (j == city_count && city_count < MAX_STATIONS) {
            strncpy(cities[city_count], items[count].city, sizeof(cities[city_count])-1);
            city_count++;
        }
        count++;
    }
    fclose(fp);

    if (count == 0) {
        free(items);
        fprintf(stderr, "No valid station readings found in the CSV file.\n");
        return 1;
    }

    printf("{\"stationCount\":%d,\"cityCount\":%d,\"pollutantValues\":%d,", count, city_count, pollutant_values);
    printf("\"averagePM25\":");
    json_number(n25 ? sum25 / n25 : -1);
    printf(",\"averagePM10\":");
    json_number(n10 ? sum10 / n10 : -1);
    printf(",\"stations\":[");
    for (i = 0; i < count; i++) {
        if (i) putchar(',');
        printf("{\"city\":"); json_string(items[i].city);
        printf(",\"station\":"); json_string(items[i].station);
        printf(",\"lastUpdate\":"); json_string(items[i].last_update);
        printf(",\"pm25\":"); json_number(items[i].pm25);
        printf(",\"pm10\":"); json_number(items[i].pm10);
        printf(",\"no2\":"); json_number(items[i].no2);
        printf(",\"so2\":"); json_number(items[i].so2);
        printf(",\"co\":"); json_number(items[i].co);
        printf(",\"o3\":"); json_number(items[i].o3);
        putchar('}');
    }
    printf("]}\n");
    free(items);
    return 0;
}
