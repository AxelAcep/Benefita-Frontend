import { useState } from "react";

export function useTablePageSize() {
  return useState(200);
}
