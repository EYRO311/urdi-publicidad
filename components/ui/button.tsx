import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm shadow-primary/25 hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30",
        cyan:
          "bg-cyan text-white shadow-sm shadow-cyan/25 hover:bg-cyan/90 hover:shadow-md",
        coral:
          "bg-coral text-white shadow-sm shadow-coral/25 hover:bg-coral/90 hover:shadow-md",
        lime:
          "bg-lime text-[#0f2419] font-bold shadow-sm hover:brightness-95",
        outline:
          "border-border bg-card text-foreground hover:border-cyan/70 hover:bg-cyan-soft/45 hover:text-foreground aria-expanded:bg-soft",
        secondary:
          "bg-soft text-accent-foreground hover:bg-primary/15 aria-expanded:bg-soft",
        ghost:
          "text-muted-foreground hover:bg-soft hover:text-foreground aria-expanded:bg-soft",
        destructive:
          "bg-coral-soft text-coral-foreground border-coral/25 hover:bg-coral hover:text-white focus-visible:border-coral focus-visible:ring-coral/25",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9.5 gap-1.5 px-3.5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6.5 gap-1 rounded-lg px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-xl px-3 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 rounded-2xl px-5 text-base",
        icon: "size-9",
        "icon-xs": "size-6.5 rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-xl",
        "icon-lg": "size-10 rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
