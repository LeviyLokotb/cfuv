#ifndef INFCALC_H
#define INFCALC_H

#include <stddef.h>

/*
P(X). Заполняет массив случайными вероятностями появления 
сообщений на входе информационного устройства, 
в сумме 1.0f. Возвращает полученную сумму вероятностей
*/
float fill_probs_in(float *arr, size_t n);

/*
P(Y/X). Заполняет матрицу n x n случайными условными вероятностями
получения сообщения на выходе при известном сообщении на входе.

Первый индекс (строка, i) -- индекс переданного сообщения

Второй индекс (столбец, j) -- индекс полученного сообщения

Сумма по строке всегда 1.0f. Вероятность безошибочной передачи не менее min_correct_prob
*/
void fill_conditional_probs(
    float **arr, 
    size_t n, 
    float min_correct_prob
);

/*
P(Y). Заполняет массив вероятностями появления 
сообщений на выходе информационного устройства.

probs_in -- массив вероятностей появления сообщений на входе P(X)

cond_probs -- матрица условных вероятностей P(Y/X)
*/
void fill_probs_out(
    float *arr, 
    size_t n, 
    float *probs_in, 
    float **cond_probs
);

/* P(X,Y). Заполняет матрицу n x n совместными вероятностями
появления конкретных сообщений на входе и на выходе 

probs_in -- массив вероятностей появления сообщений на входе P(X)

cond_probs -- матрица условных вероятностей P(Y/X)
*/
void fill_joint_probs(
    float **arr, 
    size_t n, 
    float *probs_in,
    float **cond_probs
);

/*
    τ. Заполняет массив случайными длительностями символа
    в диапазоне (0, n]. Возвращает среднее
*/
void fill_durations(float *arr, size_t n);

/* 
I(x). Количество информации (в битах)
(self-information / surprisal / shanon information) 
для события появления сообщения idx массива вероятностей probs 
*/
float self_information(float *probs, size_t idx);

/* H(X). Средняя энтропия источника */
float entropy(float *probs, size_t n);

/*
H(Y/X). Условная энтропия -- остаточная неопределённость,
энтропия шума

cond_probs -- матрица условных вероятностей P(Y/X)

joint_probs -- матрица совместных вероятностей P(X,Y)
*/
float conditional_entropy(
    float **cond_probs, 
    float **joint_probs,
    size_t n
);

/*
I(X,Y). Среднее количество информации, получаемое при неполной достоверности сообщений  
(Взаимная информация, сколько дошло от входа к выходу) 

entropy_out -- энтропия на выходе H(Y)

conditional_entropy -- условная энтропия H(Y/X)
*/
float mutual_information(
    float entropy_out, 
    float conditional_entropy
);

/*
H_max(X) Максимальная энтропия для n сообщений 
*/
float max_entropy(size_t n);

/*
    τ̅. Средняя длительность символа

    probs_in -- массив вероятностей появления сообщений на входе P(X)

    durations -- массив длительностей символов τ
*/
float mean_duration(
    float *probs_in, 
    float *durations, 
    size_t n
);

/*
    C. Пропускная способность дискретного канала без помех

    mean_dur -- средняя длительность символа τ̅
*/
float capacity_no_noise(
    size_t n, 
    float mean_dur
);

/*
    C. Пропускная способность дискретного канала с помехами

    entropy_noise -- энтропия шума H(Y/X)

    mean_dur -- средняя длительность символа τ̅
*/
float capacity_with_noise(
    size_t n, 
    float entropy_noise, 
    float mean_dur
);

/*
   I̅(Y). Скорость передачи для дискретного канала без помех 

   entropy_in -- энтропия на входе H(X) либо на выходе H(Y) (совпадают)

   mean_dur -- средняя длительность символа τ̅
*/
float speed_no_noise(
    float entropy_in,
    float mean_dur
);

/*
    I̅(Z,Y). Скорость передачи для дискретного канала с помехами

    entropy_out -- энтропия на выходе H(Y)

    entropy_noise -- энтропия шума H(Y/X)

   mean_dur -- средняя длительность символа τ̅
*/
float speed_with_noise(
    float entropy_out,
    float entropy_noise,
    float mean_dur
);

#endif