// The type the design agent reads is the ButtonProps interface. This is the LOOSE
// version: variant is any string in the world. The agent reaches for
// <Button variant="cta"> and it is not disobeying you, it is obeying the contract
// you wrote. "cta" matches nothing in your CSS, so the button renders unstyled and
// nothing errors. Loose types are permission.
interface ButtonProps {
  variant?: string
}
