; Читает строку
; Параметр 1: 2 байта, указатель на область памяти для записи
; Параметр 2: 2 байта, максимальная длина строки
; Возвращает: AX, длина прочитанной строки
readline:
    push bp
    mov bp,sp
    push si
    push bx
    push cx
    push dx

    mov si, [bp+6]
    mov dx, [bp+4]

    mov cx,0
    mov bx,0 ; для печати
    dec dx ; место под \0
    readline_loop:
        ; Следим за переполнением
        cmp cx,dx
        je readline_break

        ; чтение
        mov ah, 0x00
        int 0x16

        cmp al,0x0D ; CR
        je readline_break

        cmp al,0x08 ; Backspace
        jne readline_loop_no_bsp
            ; Ещё ничего не написано
            cmp cx,0
            je readline_loop

            ; Обрабатываем backspace
            dec si
            mov [si], 0
            dec cx

            ; Выводим
            mov ah, 0x0E
            int 0x10 ; Курсор влево
            mov al,0x20
            int 0x10 ; Переписываем символ пробелом
            mov al,0x08
            int 0x10 ; Курсор влево
            mov al,0x20
            jmp readline_loop

        readline_loop_no_bsp:
        
        cmp al,0x00 ; управляющие последовательности
        je readline_loop

        ; эхо
        mov ah, 0x0E
        int 0x10

        mov [si], al
        inc cx
        inc si

        jmp readline_loop

    readline_break:
    mov [si], 0

    mov ax, cx
    
    pop dx
    pop cx
    pop bx
    pop si
    pop bp
    ret

; Читает число до пробела или перевода строки, максимум 2 байта
; Возвращает: AX, считанное число
readn:
    push si
    push bx
    push dx

    mov bx,0
    mov si,0 ; аккумулятор
    readn_loop:
        ; Чтение
        mov ah, 0
        int 0x16

        cmp al,' ' ;
        je readn_break
        cmp al,0x0D ; CR
        je readn_break

        ; проверка на цифру
        cmp al,'0'
        jb readn_loop
        cmp al,'9'
        ja readn_loop

        sub al,'0' ; в al цифра
        ; умножаем
        mov ah, 0
        mov bx,ax

        mov ax,si
        mov dx,10
        mul dx
        jc readn_break ; si прежнее

        ; заносим в аккумулятор
        add ax,bx
        jc readn_break ; si прежнее
        mov si,ax

        ; эхо (только успешный ввод)
        mov ax,bx
        add al,'0'
        mov bx,0
        mov ah, 0x0E
        int 0x10

        jmp readn_loop

    readn_break:
    mov ax, si

    pop dx
    pop bx
    pop si
    ret