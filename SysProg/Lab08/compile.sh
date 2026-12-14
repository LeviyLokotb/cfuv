if [ ! -f "floppy.img" ]; then
    dd if=/dev/zero of=floppy.img bs=512 count=2880
fi

nasm -f bin "$1" -o demo.bin && \
dd if=demo.bin of=floppy.img conv=notrunc