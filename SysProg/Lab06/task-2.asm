; Сумма абсолютных значений элементов массива
org 0x0100
.model tiny

; Инициализируем массив из 100 слов
; Значения чередуются: 1 и -2
; Результат: 5*|1| + 5*|-2| = 15
.data
array dw 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE, 1, 0xFFFE

.code
_length equ 10

; Аккумулятор суммы
mov dx,0
mov ax,0
; Счётчик переполнений
mov di,0

mov cx,_length ; счётчик итераций
lea si,array   ; указатель на элемент

test cx,cx     ; проверка на массив длины 0
jz end

iter:
    mov bx,[si]
    call abssum

    add si,2 ; размер элемента массива
    dec cx
    jnz iter
end:
	hlt

; dx:ax = dx:ax + |bx|
abssum:
    test bx,bx ; проверяем знак
    jns abssum_positive
        ; Число отрицательно
        neg bx

    abssum_positive:
    ; В sign бите 0, можно воспринимать число как беззнаковое
    add ax,bx
    adc dx,0
    ret