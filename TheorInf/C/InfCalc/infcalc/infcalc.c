#include "infcalc.h"
#include <stddef.h>
#include <stdlib.h>
#include <math.h>


float self_information(float *probs, size_t idx){
    if (probs[idx]<=0){
        return 0;
    }
    return -log2f(probs[idx]);
}

float entropy(float *probs, size_t n){
    float sum = 0.0f;
    for (size_t i = 0; i<n; i++){
        if (probs[i] <= 0){
            continue;
        }
        sum += probs[i] * self_information(probs,i);
    }
    return sum;
}

float conditional_entropy(
    float **cond_probs, 
    float **joint_probs,
    size_t n
){
    float sum = 0.0f;
    for (size_t i = 0; i<n; i++){
        for (size_t j = 0; j<n; j++){
            if (cond_probs[i][j] == 0.0f){
                continue;
            }
            sum += joint_probs[i][j] * log2f(cond_probs[i][j]);
        }
    }

    return -sum;
}

float mutual_information(
    float entropy_out, 
    float conditional_entropy
){
    return entropy_out - conditional_entropy;
}

float max_entropy(size_t n){
    if (n <= 1) return 0.0f;
    return log2f((float)n);
}

float mean_duration(
    float *probs, 
    float *durations, 
    size_t n
){
    float sum = 0.0f;
    for (size_t i = 0; i<n; i++){
        sum += probs[i] * durations[i];
    }
    return sum;
}

float capacity_no_noise(size_t n, float mean_dur){
    return capacity_with_noise(n, 0, mean_dur);
}

float capacity_with_noise(
    size_t n, 
    float entropy_noise, 
    float mean_dur
){
    if (mean_dur <= 0.0f) return 0.0f;
    return (log2f(n) - entropy_noise) / mean_dur;
}

float speed_no_noise(
    float entropy_in,
    float mean_dur
){
    return speed_with_noise(entropy_in, 0.0f, mean_dur);
}

float speed_with_noise(
    float entropy_out,
    float entropy_noise,
    float mean_dur
){
    if (mean_dur <= 0.0f) return 0.0f;
    return (entropy_out - entropy_noise) / mean_dur;
}