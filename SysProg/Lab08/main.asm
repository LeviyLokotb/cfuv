org 0x7C00
bits 16

; Код
start:
    ;# Ввод сида
    mov si, msg_seed
    push si
    call print
    add sp, 2

    call readn ; число в AX
    mov [lcg_seed],ax

    call println

    ;# Ввод длины
    mov si, msg_str
    push si
    call print
    add sp, 2

    call readn ; число в AX
    mov cx,ax ; длина в CX

    call println

    cmp cx,32
    ; Если длина слишком большая говорим об этом и прыгаем в начало
    jbe good_len
        mov si, msg_err
        push si
        call print
        add sp, 2

        call println

        jmp start
    good_len:

    ;# Вычисление F
    mov si, msg_head
    push si
    call print
    add sp, 2

    call println

    loop_f:
        ; 3 числа
        mov di,3
        loop_inner:
            call lcg_next
            push ax
            
            ; Печать
            push ax
            call print_u16
            add sp,2

            mov si, msg_del
            push si
            call print
            add sp, 2

            dec di
            jnz loop_inner

        call formula
        jnc loop_f_ok
            ; Деление на 0
            call println

            mov si, msg_divbz
            push si
            call print
            add sp, 2

            jmp main_ret
        loop_f_ok:
        ; Печать
        push ax
        call print_u16
        add sp,2

        call println

        inc si
        loop loop_f

    call println
        
    main_ret:
    ;cli ; запрещаем прерывания
    ;hlt
    ;jmp $
    jmp start


%include "lcg.asm"
%include "print.asm"
%include "read.asm"
%include "formula.asm"

; Данные
    msg_line db " ", 0
    msg_seed  db "Enter seed: ", 0
    msg_str  db "Enter array length: ", 0
    msg_err  db "Max len is 32", 0
    msg_head  db "  A   |   B   |   D   |   F", 0
    msg_del  db " | ", 0
    msg_divbz  db "Div by 0", 0

    ; Добиваем размер до 510 байт
    times 510-($-$$) db 0
    dw 0xAA55 ; сигнатура загрузочного сектора BIOS (итого 512 байт)