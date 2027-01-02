"use client";

import { Box, Button, useDisclosure } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { ChromePicker, ColorResult } from "react-color";
import stores from "../../../store/stores";
import theme from "../../../theme/theme";

interface ColorPickerComponentProps {
  currentColor?: string;
  onColorChange?: (hex: string) => void;
}

const ColorPickerComponent = observer(({ currentColor, onColorChange }: ColorPickerComponentProps) => {
  const {
    themeStore: { setThemeConfig },
  } = stores;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [color, setColor] = useState(currentColor || "#7c3aed");

  useEffect(() => {
    if (currentColor) {
      setColor(currentColor);
    }
  }, [currentColor]);

  const handleColorChange = (newColor: ColorResult) => {
    setColor(newColor.hex);
    theme.colors.custom.light.primary = newColor.hex;
    setThemeConfig("colors.custom.light.primary", newColor.hex);
    onColorChange?.(newColor.hex);
  };

  const pickerStyles = {
    default: {
      picker: {
        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.15)",
        borderRadius: "10px",
        background: "#fff",
        border: "1px solid #ccc",
        zIndex: "999",
      },
    },
  };

  return (
    <>
      <Button
        onClick={isOpen ? onClose : onOpen}
        colorScheme="teal"
        size="sm"
        borderRadius="10px"
        fontWeight="600"
      >
        Custom Color
      </Button>
      {isOpen && (
        <Box position="absolute" zIndex={999} mt={2}>
          <ChromePicker
            color={color}
            onChange={handleColorChange}
            disableAlpha
            styles={pickerStyles}
          />
        </Box>
      )}
    </>
  );
});

export default ColorPickerComponent;
