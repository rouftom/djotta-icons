import React, { useState, useRef } from 'react'
import {
  Grid,
  Box,
} from "@mui/material"
import { useTheme } from '@mui/material/styles'

import Media from "./Media"

function FileUploaderWrapper() {
  const theme = useTheme()

  return (
    <Box sx={{ display: 'flex', flexGrow: 1 }}>
      <Grid
        container
        spacing={2}
        alignItems="stretch"
        justifyContent="center"
      >
        <Grid item xs={12} sm={9} md={9}>
          <Media />
        </Grid>
      </Grid>
    </Box>
  )
}

export default FileUploaderWrapper
