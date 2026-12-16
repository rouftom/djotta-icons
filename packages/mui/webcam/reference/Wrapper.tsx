import { Box, Grid } from '@mui/material'

import Media from './Media'

function FileUploaderWrapper() {
  return (
    <Box sx={{ display: 'flex', flexGrow: 1 }}>
      <Grid
        container
        spacing={2}
        sx={{ alignItems: 'stretch', justifyContent: 'center' }}
      >
        <Grid size={{ xs: 12, sm: 9, md: 9 }}>
          <Media />
        </Grid>
      </Grid>
    </Box>
  )
}

export default FileUploaderWrapper
