org 0x7C00
bits 16

; Код
    ;# Ввод строки
    mov si, msg_str
    push si ; указатель на строку
    call print
    add sp, 2

    mov di,buf
    push di ; указатель на буфер для записи
    push word 16 ; максимальная длина строки
    call readline
    add sp,4

    mov si, msg_line
    push si ; указатель на строку
    call println
    add sp, 2

    ;# Длина строки
    mov si, buf
    push si
    call strlen
    add sp, 2
    push ax ; сохраняем длину

    ;# Разворот строки
    mov si, buf
    push si
    call strinv
    add sp, 2

    mov si, msg_res
    push si
    call print
    add sp, 2

    mov si, buf
    push si
    call println
    add sp, 2

    ;# Ввод числа (для задержки)
    mov si, msg_num
    push si
    call print
    add sp, 2

    call readn ; число в AX

    mov si, msg_line
    push si ; указатель на строку
    call println
    add sp, 2

    push ax ; время ожидания
    call sleep
    add sp, 2

    mov si, msg_done
    push si
    call println
    add sp, 2

    cli ; запрещаем прерывания
    hlt
    jmp $

; Процедуры
%include "print.asm"
%include "sleep.asm"
%include "str.asm"
%include "read.asm"

; Данные
    msg_line db 0
    msg_str  db "Enter a string: ", 0
    msg_res  db "Reversed: ", 0
    msg_num  db "Enter delay (ms): ", 0
    msg_done db "Done.", 0

    buf times 16 db 0

    ; Добиваем размер до 510 байт
    times 510-($-$$) db 0
    dw 0xAA55 ; сигнатура загрузочного сектора BIOS (итого 512 байт)