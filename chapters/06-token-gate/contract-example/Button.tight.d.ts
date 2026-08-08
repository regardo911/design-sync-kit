// The TIGHT version. Same component, same everything else. variant is now one of
// exactly two values, so <Button variant="cta"> is no longer a thing the contract
// permits and the agent does not reach for it. You did not write a better prompt.
// You narrowed a type, and the narrowing is the instruction.
interface ButtonProps {
  variant?: 'primary' | 'ghost'
}
