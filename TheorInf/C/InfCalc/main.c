#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "infcalc/infcalc.h"

#define _LEN 24
#define _EXPERIMENTS 5

/* Печатает массив с заголовком */
static void print_array(const char *name, float *arr, size_t n){
    printf("%s = [ ", name);
    for (size_t i = 0; i < n; i++) {
        printf("%.4f", arr[i]);
        if (i + 1 < n) printf(", ");
    }
    printf(" ]\n");
}

/* Выделяет матрицу n x n */
static float **alloc_matrix(size_t n){
    float **m = (float **)malloc(n * sizeof(float *));
    if (!m) return NULL;
    for (size_t i = 0; i < n; i++) {
        m[i] = (float *)malloc(n * sizeof(float));
        if (!m[i]) {
            for (size_t k = 0; k < i; k++) free(m[k]);
            free(m);
            return NULL;
        }
    }
    return m;
}

/* бит/мкс -> Кбит/с */
static float bitpmcs_to_kbitps(float bitpmcs) {
    return bitpmcs * 1e3f;
}

/* Освобождает матрицу n x n */
static void free_matrix(float **m, size_t n){
    if (!m) return;
    for (size_t i = 0; i < n; i++) free(m[i]);
    free(m);
}

int main(int argc, char* argv[]) {
    srand((unsigned)time(NULL));

    size_t LEN = _LEN;
    size_t EXPERIMENTS = _EXPERIMENTS;

    /* --- Разбор аргументов --- */
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--len") == 0 && i + 1 < argc) {
            LEN = (size_t)atoi(argv[++i]);
        } else if (strcmp(argv[i], "--exp") == 0 && i + 1 < argc) {
            EXPERIMENTS = (size_t)atoi(argv[++i]);
        } else {
            fprintf(stderr, "Неизвестный аргумент: %s\n", argv[i]);
            fprintf(stderr, "Использование: %s [--len N] [--exp M]\n", argv[0]);
            return 1;
        }
    }

    if (LEN < 2 || EXPERIMENTS < 1) {
        fprintf(stderr, "Некорректные параметры: len=%zu, exp=%zu\n", LEN, EXPERIMENTS);
        return 1;
    }

    /* --- Выделение памяти --- */
    float *probs_y  = (float *)malloc(LEN * sizeof(float));   /* P(Y) — вход */
    float *probs_z  = (float *)malloc(LEN * sizeof(float));   /* P(Z) — выход */
    float *tau      = (float *)malloc(LEN * sizeof(float));   /* τ_i */
    float **pzy = alloc_matrix(LEN);                          /* P(Z/Y) */
    float **joint = alloc_matrix(LEN);                        /* P(Y,Z) */

    if (!probs_y || !probs_z || !tau || !pzy || !joint) {
        fprintf(stderr, "Ошибка выделения памяти\n");
        return 1;
    }

    float Hmax = max_entropy(LEN);

    /* Суммы по серии для усреднения */
    float sum_I_no_noise = 0.0f;
    float sum_C_no_noise = 0.0f;
    float sum_I_noise    = 0.0f;
    float sum_C_noise    = 0.0f;

    printf("Параметры: LEN = %zu, EXPERIMENTS = %zu\n", LEN, EXPERIMENTS);
    printf("H_max = log2(%zu) = %.4f бит\n", LEN, Hmax);

    for (size_t exp = 1; exp <= EXPERIMENTS; exp++) {
        printf("\n========================================\n");
        printf("Эксперимент #%zu\n", exp);
        printf("========================================\n");

        /* (а) P(Y) — вероятности на входе */
        fill_probs_in(probs_y, LEN);

        /* (б) P(Z/Y) — матрица перехода */
        fill_conditional_probs(pzy, LEN, 0.7f);

        /* P(Z) — вероятности на выходе */
        fill_probs_out(probs_z, LEN, probs_y, pzy);

        /* P(Y,Z) — совместные вероятности */
        fill_joint_probs(joint, LEN, probs_y, pzy);

        /* (б) Длительности символов */
        fill_durations(tau, LEN);
        float tau_mean = mean_duration(probs_y, tau, LEN);

        /* Энтропии */
        float HY  = entropy(probs_y, LEN);       /* H(Y) */
        float HZ  = entropy(probs_z, LEN);       /* H(Z) */
        float HZY = conditional_entropy(pzy, joint, LEN); /* H(Z/Y) */

        /* --- Вывод сгенерированных данных --- */
        print_array("P(Y)     ", probs_y, LEN);
        print_array("τ        ", tau, LEN);

        printf("\n-- Энтропии --\n");
        printf("H(Y)       = %.4f бит\n", HY);
        printf("H(Z)       = %.4f бит\n", HZ);
        printf("H(Z/Y)     = %.4f бит  (шум канала)\n", HZY);

        printf("\n-- Средняя длительность --\n");
        printf("τ̅          = %.4f мкс\n", tau_mean);

        /* (г) Канал без помех: скорость и пропускная способность */
        float I_no_noise = speed_no_noise(HY, tau_mean);
        float C_no_noise = capacity_no_noise(LEN, tau_mean);

        /* (д) Канал с помехами: скорость и пропускная способность */
        float I_noise = speed_with_noise(HZ, HZY, tau_mean);
        float C_noise = capacity_with_noise(LEN, HZY, tau_mean);

        printf("\n-- Канал без помех --\n");
        printf(
            "Скорость передачи I_0        = %.4f бит/мкс (%.4f Кбит/с)\n", 
            I_no_noise, bitpmcs_to_kbitps(I_no_noise)
        );
        printf("Пропускная способность C_0   = %.4f бит/мкс (%.4f Кбит/с)\n", 
            C_no_noise, bitpmcs_to_kbitps(C_no_noise)
        );

        printf("\n-- Канал с помехами --\n");
        printf("Скорость передачи I          = %.4f бит/мкс (%.4f Кбит/с)\n", 
            I_noise, bitpmcs_to_kbitps(I_noise)
        );
        printf("Пропускная способность C     = %.4f бит/мкс (%.4f Кбит/с)\n", 
            C_noise, bitpmcs_to_kbitps(C_noise)
        );

        /* --- Накопление --- */
        sum_I_no_noise += I_no_noise;
        sum_C_no_noise += C_no_noise;
        sum_I_noise    += I_noise;
        sum_C_noise    += C_noise;
    }

    /* --- Итоги по серии --- */
    printf("\n========================================\n");
    printf("Итоги серии (%zu экспериментов)\n", EXPERIMENTS);
    printf("========================================\n");
    printf("Средняя скорость без помех     I̅_0 = %.4f бит/мкс (%.4f Кбит/с)\n", 
        sum_I_no_noise / EXPERIMENTS, bitpmcs_to_kbitps(sum_I_no_noise / EXPERIMENTS));
    printf("Средняя пропускная без помех   C̅_0 = %.4f бит/мкс (%.4f Кбит/с)\n", 
        sum_C_no_noise / EXPERIMENTS, bitpmcs_to_kbitps(sum_C_no_noise / EXPERIMENTS));
    printf("Средняя скорость с помехами    I̅   = %.4f бит/мкс (%.4f Кбит/с)\n", 
        sum_I_noise    / EXPERIMENTS, bitpmcs_to_kbitps(sum_I_noise    / EXPERIMENTS));
    printf("Средняя пропускная с помехами  C̅   = %.4f бит/мкс (%.4f Кбит/с)\n", 
        sum_C_noise    / EXPERIMENTS, bitpmcs_to_kbitps(sum_C_noise    / EXPERIMENTS));

    /* --- Освобождение --- */
    free(probs_y);
    free(probs_z);
    free(tau);
    free_matrix(pzy, LEN);
    free_matrix(joint, LEN);

    return 0;
}