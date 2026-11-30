const Box = ({ children }) => {

  const boxStyle = {
    backgroundColor: '#000',
    padding: '8px 12px',
    borderRadius: '4px',
  };

  return (
    <div style={boxStyle}>{children}</div>
  )
}

export default Box;