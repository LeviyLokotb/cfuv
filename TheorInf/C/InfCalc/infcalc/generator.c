#include "infcalc.h"
#include <stdlib.h>

/* Возвращает случайное float в диапазоне [0;1) */
static float rand_float(){
    return (float)rand() / ( (float)RAND_MAX + 1.0f );
}

/* Нормализует массив */
static float normalize_with_sum(float *arr, size_t n, float sum){
    // Нормируем по сумме
    float norma_sum = 0.0f;
    for(size_t i=0; i<n; i++){
        arr[i] /= sum;
        norma_sum += arr[i];
    }
    return norma_sum;
}

float fill_probs_in(float *arr, size_t n){
    // Заполняем числами
    float sum = 0.0f;
    for(size_t i=0; i<n; i++){
        float r = rand_float();
        arr[i] = r;
        sum += r;
    }
    // Проверяем на 0
    if (sum == 0.0f){
        for(size_t i=0; i<n; i++){
            arr[i] = 1.0f / n;
        }
        return 1.0f;
    }

    // Нормируем по сумме
    float norma_sum = normalize_with_sum(arr, n, sum);
    return norma_sum;
}

void fill_conditional_probs(
    float **arr, 
    size_t n, 
    float min_correct_prob
){
    if (n == 1) {
        arr[0][0] = 1.0f;
        return;
    }
    for(size_t i=0; i<n; i++) {
        // Заполняем строку
        float sum = 0.0f; 
        for(size_t j=0; j<n; j++) {
            if (i == j) continue;
            arr[i][j] = rand_float();
            sum += arr[i][j];
        }
        // Приводим вероятности
        float incorrect_prob = rand_float()*(1-min_correct_prob);
        arr[i][i] = 1-incorrect_prob;
        for(size_t j=0; j<n; j++) {
            if (i == j) continue;
            // Если сумма 0, распределяем вероятности равномерно
            if (sum <= 0.0f) {
                arr[i][j] = incorrect_prob / (n-1);
                continue;
            }
            // Нормализуем
            arr[i][j] /= sum;
            // Сумма не больше чем 1 - arr[i, i]
            arr[i][j] *= incorrect_prob;
        }
    }
}

void fill_probs_out(
    float *arr, 
    size_t n, 
    float *probs_in, 
    float **cond_probs
){
    for(size_t j=0; j<n; j++){
        float sum = 0.0f;
        for(size_t i=0; i<n; i++){
            sum += probs_in[i] * cond_probs[i][j];
        }
        arr[j] = sum;
    }
}


void fill_joint_probs(
    float **arr, 
    size_t n, 
    float *probs_in,
    float **cond_probs
){
    for(size_t i=0; i<n; i++){
        for(size_t j=0; j<n; j++){
            arr[i][j] = probs_in[i] * cond_probs[i][j];
        }
    }
}

void fill_durations(float *arr, size_t n){
    for(size_t i=0; i<n; i++){
        arr[i] = rand_float()*n;
        if (arr[i] <= 0.0f) arr[i] = 1e-6;
    }
}