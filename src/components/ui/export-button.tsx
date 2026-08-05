"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Download, Copy, ChevronDown } from "lucide-react";
import { copyToClipboard, downloadAsFile } from "@/lib/export-utils";
import { toast } from "sonner";

type Props = {
  text: string;
  filename: string;
  label?: string;
  size?: "default" | "sm";
};

export function ExportButton({ text, filename, label = "导出", size = "default" }: Props) {
  const [open, setOpen] = useState(false);

  async function handleCopy() {
    const result = await copyToClipboard(text, label);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
    setOpen(false);
  }

  function handleDownload() {
    downloadAsFile(text, filename);
    toast.success(`已下载 ${filename}`);
    setOpen(false);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size={size}>
          <Download className="h-4 w-4 mr-2" />{label}<ChevronDown className="h-3 w-3 ml-1 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={handleCopy}>
          <Copy className="h-4 w-4 mr-2" />复制到剪贴板
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDownload}>
          <Download className="h-4 w-4 mr-2" />下载为文件
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
