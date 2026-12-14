import React, { useState } from 'react'
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  IconButton,
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalOverlay,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
} from '@chakra-ui/icons'
import {
  FiMail,
  FiPhone,
  FiExternalLink,
  FiZoomIn,
  FiZoomOut,
  FiRotateCcw,
  FiGrid,
  FiList,
} from 'react-icons/fi'
import { LuExpand } from 'react-icons/lu'
import { useNavigate, useParams } from 'react-router-dom'

type Vehicle = {
  id: string
  title: string
  subtitle: string
  price: number
  autoScoutUrl: string
  cardImage?: { src: string; alt: string }
  galleryImages: { id: number; src: string; alt: string }[]
}

const vehicles: Vehicle[] = [
  {
    id: 'audi',
    title: 'AUDI RS Q3 2.5 TFSI quattro S-Tronic',
    subtitle:
      '04.2021 | Halbautomatisch | Benzin | SUV / Geländewagen | 400 PS | Grau | Occasion',
    price: 43800,
    autoScoutUrl:
      'https://www.autoscout24.ch/de/d/20980140?utm_source=app_share&utm_medium=social-network&utm_campaign=as24_share_ios',
    cardImage: {
      src: '/current/car_1/card_2.jpg',
      alt: 'Audi RS Q3 Frontansicht schräg',
    },
    galleryImages: [
      { id: 1, src: '/current/car_1/card_1.jpg', alt: 'Audi RS Q3 Frontansicht' },
      { id: 2, src: '/current/car_1/card_2.jpg', alt: 'Audi RS Q3 Frontansicht schräg' },
      { id: 3, src: '/current/car_1/card_3.jpg', alt: 'Audi RS Q3 Heckansicht schräg' },
      { id: 4, src: '/current/car_1/card_4.jpg', alt: 'Audi RS Q3 Heckansicht' },
      { id: 5, src: '/current/car_1/card_5.jpg', alt: 'Audi RS Q3 Seitenansicht' },
      { id: 6, src: '/current/car_1/card_6.jpg', alt: 'Audi RS Q3 Cockpit und Fahrersitz' },
      { id: 7, src: '/current/car_1/card_7.jpg', alt: 'Audi RS Q3 Innenraum vorn' },
    ],
  },
  {
    id: 'cupra',
    title: 'CUPRA 2.0 TSI 4Drive DSG',
    subtitle:
      '07.2021 | Halbautomatisch | Benzin | SUV / Geländewagen | 300 PS | Schwarz | Occasion',
    price: 26900,
    autoScoutUrl:
      'https://www.autoscout24.ch/de/21068181?utm_source=app_share&utm_medium=social-network&utm_campaign=as24_share_ios',
    galleryImages: [
      { id: 1, src: '/current/car_2/card_1.jpg', alt: 'CUPRA 2.0 TSI Frontansicht' },
      { id: 2, src: '/current/car_2/card_2.jpg', alt: 'CUPRA 2.0 TSI Seitenansicht' },
      { id: 3, src: '/current/car_2/card_3.jpg', alt: 'CUPRA 2.0 TSI Heckansicht' },
      { id: 4, src: '/current/car_2/card_4.jpg', alt: 'CUPRA 2.0 TSI Innenraum' },
    ],
  },
]

const UNIFIED_HOVER = {
  transform: 'translateX(2px) scale(1.04)',
}

const UNIFIED_HOVER_CENTERED = {
  transform: 'translateY(-50%) translateX(2px) scale(1.04)',
}

export default function Inventory() {
  const navigate = useNavigate()
  const { vehicleId } = useParams<{ vehicleId?: string }>()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedImageId, setSelectedImageId] = useState(1)
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  const [touchStartDistance, setTouchStartDistance] = useState<
    number | null
  >(null)

  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchEndX, setTouchEndX] = useState<number | null>(null)

  const selectedVehicleId = vehicleId && vehicles.some((item) => item.id === vehicleId)
    ? vehicleId
    : null
  const vehicle =
    vehicles.find((item) => item.id === selectedVehicleId) ?? vehicles[0]
  const galleryImages = vehicle.galleryImages
  const inquiryHref = `mailto:info@alpenautomobile.ch?subject=Fahrzeuganfrage%3A%20${encodeURIComponent(vehicle.title)}`

  const selectedImageIndex = galleryImages.findIndex(
    (image) => image.id === selectedImageId,
  )

  const selectedImage =
    galleryImages[selectedImageIndex] ?? galleryImages[0]

  const showPreviousImage = () => {
    const previousIndex =
      (selectedImageIndex - 1 + galleryImages.length) %
      galleryImages.length

    setSelectedImageId(galleryImages[previousIndex].id)
    setZoomLevel(1)
  }

  const showNextImage = () => {
    const nextIndex =
      (selectedImageIndex + 1) % galleryImages.length

    setSelectedImageId(galleryImages[nextIndex].id)
    setZoomLevel(1)
  }

  const openFullscreen = () => {
    setZoomLevel(1)
    setIsFullscreenOpen(true)
  }

  const closeFullscreen = () => {
    setIsFullscreenOpen(false)
    setZoomLevel(1)
    setTouchStartX(null)
    setTouchEndX(null)
    setTouchStartDistance(null)
  }

  const handleZoomIn = () => {
    setZoomLevel((currentZoom) =>
      Math.min(currentZoom + 0.25, 3),
    )
  }

  const handleZoomOut = () => {
    setZoomLevel((currentZoom) =>
      Math.max(currentZoom - 0.25, 1),
    )
  }

  const handleResetZoom = () => {
    setZoomLevel(1)
  }

  const handleTouchStart = (
    event: React.TouchEvent<HTMLDivElement>,
  ) => {
    if (event.touches.length === 1 && zoomLevel === 1) {
      setTouchStartX(event.touches[0].clientX)
      setTouchEndX(null)
    }

    if (event.touches.length === 2) {
      const distance = Math.hypot(
        event.touches[0].clientX -
          event.touches[1].clientX,
        event.touches[0].clientY -
          event.touches[1].clientY,
      )

      setTouchStartDistance(distance)
    }
  }

  const handleTouchMove = (
    event: React.TouchEvent<HTMLDivElement>,
  ) => {
    if (event.touches.length === 1 && zoomLevel === 1) {
      setTouchEndX(event.touches[0].clientX)
    }

    if (
      event.touches.length === 2 &&
      touchStartDistance !== null
    ) {
      const distance = Math.hypot(
        event.touches[0].clientX -
          event.touches[1].clientX,
        event.touches[0].clientY -
          event.touches[1].clientY,
      )

      const ratio = distance / touchStartDistance

      setZoomLevel((currentZoom) =>
        Math.min(
          Math.max(currentZoom * ratio, 1),
          3,
        ),
      )

      setTouchStartDistance(distance)
    }
  }

  const handleTouchEnd = () => {
    if (
      touchStartX !== null &&
      touchEndX !== null &&
      zoomLevel === 1
    ) {
      const swipeDistance = touchStartX - touchEndX
      const minimumSwipeDistance = 50

      if (swipeDistance > minimumSwipeDistance) {
        showNextImage()
      }

      if (swipeDistance < -minimumSwipeDistance) {
        showPreviousImage()
      }
    }

    setTouchStartX(null)
    setTouchEndX(null)
    setTouchStartDistance(null)
  }

  const handleWheelZoom = (
    event: React.WheelEvent<HTMLDivElement>,
  ) => {
    if (window.innerWidth < 768) {
      return
    }

    event.preventDefault()

    if (event.deltaY < 0) {
      handleZoomIn()
    } else {
      handleZoomOut()
    }
  }

  if (selectedVehicleId === null) {
    return (
      <Box
        className="inventory-page"
        as="main"
        h={{ base: 'auto', xl: '100%' }}
        minH={{ base: '100vh', xl: 0 }}
        w="100%"
        bg="#050505"
        color="white"
        display="flex"
        flexDirection="column"
        overflow={{ xl: 'hidden' }}
      >
        <Container
          maxW="1600px"
          px={{ base: 4, md: '6%' }}
          py={{ base: 5, md: 8 }}
          h={{ base: 'auto', xl: '100%' }}
          minH={{ base: '100vh', xl: 0 }}
          flex="1"
          display="flex"
          flexDirection="column"
        >
          <Flex justify="space-between" align="flex-start" mb={6} gap={4}>
            <Box>
              <Flex align="center" gap={3}>
                <Box
                  w="4px"
                  h={{ base: '26px', md: '32px' }}
                  bg="#b21a18"
                  borderRadius="full"
                  flexShrink={0}
                />
                <Box>
                  <Heading
                    as="h1"
                    fontSize={{ base: 'md', md: 'xl' }}
                    lineHeight="1"
                    fontWeight="800"
                    letterSpacing="-0.035em"
                  >
                    Fahrzeugbestand
                  </Heading>
                </Box>
              </Flex>
            </Box>

            <Flex role="group" aria-label="Ansicht wählen" gap={1}>
              <IconButton
                aria-label="Rasteransicht"
                aria-pressed={viewMode === 'grid'}
                icon={<FiGrid />}
                variant="ghost"
                color={viewMode === 'grid' ? '#e52224' : 'whiteAlpha.700'}
                onClick={() => setViewMode('grid')}
                _hover={{ bg: 'whiteAlpha.100' }}
              />
              <IconButton
                aria-label="Listenansicht"
                aria-pressed={viewMode === 'list'}
                icon={<FiList />}
                variant="ghost"
                color={viewMode === 'list' ? '#e52224' : 'whiteAlpha.700'}
                onClick={() => setViewMode('list')}
                _hover={{ bg: 'whiteAlpha.100' }}
              />
            </Flex>
          </Flex>

          <SimpleGrid
            columns={viewMode === 'grid' ? { base: 1, md: 2, xl: 3 } : 1}
            gridTemplateRows={
              viewMode === 'list'
                ? `repeat(${vehicles.length}, minmax(0, 1fr))`
                : undefined
            }
            spacing={{ base: 6, md: 3 }}
            flex="1"
            minH={{ xl: 0 }}
          >
            {vehicles.map((item) => (
              <Box
                key={item.id}
                h={{ xl: '100%' }}
                overflow="hidden"
                border="1px solid"
                borderColor="whiteAlpha.200"
                borderRadius="10px"
                bg="#171717"
              >
                <Flex
                  h={{ xl: '100%' }}
                  direction={{
                    base: 'column',
                    sm: viewMode === 'list' ? 'row' : 'column',
                  }}
                >
                  <Image
                    src={(item.cardImage ?? item.galleryImages[0]).src}
                    alt={(item.cardImage ?? item.galleryImages[0]).alt}
                    w={{
                      base: '100%',
                      sm: viewMode === 'list' ? '300px' : '100%',
                    }}
                    h={{ base: '252px', sm: '305px', xl: '100%' }}
                    flex={{ xl: viewMode === 'grid' ? 1.2 : 'none' }}
                    minH={{ xl: 0 }}
                    flexShrink={0}
                    objectFit="cover"
                    objectPosition="center"
                    bg="#111"
                  />

                  <Flex
                    direction="column"
                    flex="1"
                    px={4}
                    pt={5}
                    pb={3}
                    minW={0}
                  >
                    <Box
                      flex="1"
                      display="flex"
                      flexDirection="column"
                      justifyContent="center"
                    >
                      <Heading
                        as="h2"
                        fontSize="md"
                        fontWeight="600"
                        mb={2}
                      >
                        {item.title}
                      </Heading>
                      <Text
                        color="whiteAlpha.800"
                        fontSize="sm"
                        mb={4}
                      >
                        {item.subtitle}
                      </Text>

                      <Box h="1px" bg="whiteAlpha.200" mb={4} />
                      <Text
                        fontSize="xl"
                        fontWeight="600"
                        mb={3}
                      >
                        CHF {item.price.toLocaleString('de-CH')}.–
                      </Text>
                    </Box>

                    <Flex mt="auto" gap={2}>
                      <Button
                        flex={viewMode === 'list' ? '0 1 180px' : 1}
                        minW={0}
                        h={viewMode === 'list' ? '40px' : '50px'}
                        px={viewMode === 'list' ? 3 : 4}
                        justifyContent="space-between"
                        bg="#b91c1c"
                        color="white"
                        fontSize="sm"
                        _hover={{ bg: '#a31919' }}
                        onClick={() => {
                          setSelectedImageId(1)
                          setZoomLevel(1)
                          navigate(`/inventory/${item.id}`)
                        }}
                      >
                        Fahrzeug ansehen
                        <ChevronRightIcon boxSize={5} />
                      </Button>
                      <Button
                        as="a"
                        href="tel:+41768193273"
                        flex={viewMode === 'list' ? '0 1 120px' : 1}
                        minW={0}
                        h={viewMode === 'list' ? '40px' : '50px'}
                        px={3}
                        variant="outline"
                        borderColor="whiteAlpha.300"
                        color="whiteAlpha.900"
                        fontSize="sm"
                        leftIcon={<FiPhone size={16} />}
                        _hover={{ bg: 'whiteAlpha.100' }}
                      >
                        Anrufen
                      </Button>
                    </Flex>
                  </Flex>
                </Flex>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>
    )
  }

  return (
    <Box
      className="inventory-page"
      as="main"
      position="relative"
      h={{ base: 'auto', xl: '100%' }}
      minH={{ base: '100vh', xl: 0 }}
      w="100%"
      bg="#000000"
      color="white"
      overflow="hidden"
      display="flex"
      flexDirection="column"
    >
      <Box
        className="inventory-page-background"
        position="absolute"
        inset={0}
        pointerEvents="none"
        bg="
          radial-gradient(
            circle at 75% 20%,
            rgba(255,255,255,0.035),
            transparent 30%
          ),
          linear-gradient(
            180deg,
            #000000 0%,
            #282828 45%,
            #000000 100%
          )
        "
      />

      <Container
        className="inventory-container"
        position="relative"
        zIndex={1}
        w="100%"
        maxW="1600px"
        px={{ base: 4, md: '6%' }}
        pt={{ base: 5, md: 10 }}
        pb={{ base: 8, md: 0 }}
        h={{ base: 'auto', xl: '100%' }}
        minH={{ base: '100vh', xl: 0 }}
        flex="1"
        display="flex"
        flexDirection="column"
        overflowY={{
          base: 'visible',
          xl: 'hidden',
        }}
        css={{
          WebkitOverflowScrolling: 'touch',
        }}
      >
      <Button
        mb={5}
        w="auto"
        alignSelf="flex-start"
        variant="ghost"
        color="whiteAlpha.800"
        px={0}
        justifyContent="flex-start"
        leftIcon={<ChevronLeftIcon />}
        onClick={() => navigate('/inventory')}
        _hover={{ bg: 'whiteAlpha.100' }}
      >
        Zur Bestandsübersicht
      </Button>

      <Flex
        className="inventory-layout"
        flex={{ xl: 1 }}
        minH={{ xl: 0 }}
        mt={{
          base: 6,
          md: 8,
        }}
        direction={{
          base: 'column',
          md: 'row',
        }}
        gap={{
          base: 4,
          md: 6,
        }}
      >
        {/* Gallery */}
        <Box
          className="inventory-gallery"
          flex="1"
          minW={0}
          minH={{ xl: 0 }}
          display={{ xl: 'flex' }}
          flexDirection={{ xl: 'column' }}
        >
          <Box
            className="inventory-main-image"
            position="relative"
            flex={{ xl: 1 }}
            minH={{ xl: 0 }}
            h={{
              base: '260px',
              sm: '340px',
              md: '560px',
              xl: 'auto',
            }}
            borderRadius="xl"
            overflow="hidden"
            bg="#111"
          >
            <Image
              className="inventory-main-photo"
              src={selectedImage.src}
              alt={selectedImage.alt}
              objectFit="contain"
              objectPosition="center"
              w="100%"
              h="100%"
              userSelect="none"
              draggable={false}
            />

            <IconButton
              aria-label="Vorheriges Bild"
              icon={<ChevronLeftIcon boxSize={6} />}
              position="absolute"
              top="50%"
              left={2}
              transform="translateY(-50%)"
              color="white"
              bg="blackAlpha.700"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              size="md"
              zIndex={2}
              onClick={showPreviousImage}
              _hover={UNIFIED_HOVER_CENTERED}
              _active={{
                transform: 'translateY(-50%) scale(0.94)',
              }}
            />

            <IconButton
              aria-label="Nächstes Bild"
              icon={<ChevronRightIcon boxSize={6} />}
              position="absolute"
              top="50%"
              right={2}
              transform="translateY(-50%)"
              color="white"
              bg="blackAlpha.700"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              size="md"
              zIndex={2}
              onClick={showNextImage}
              _hover={UNIFIED_HOVER_CENTERED}
              _active={{
                transform: 'translateY(-50%) scale(0.94)',
              }}
            />

            <IconButton
              aria-label="Vollbild öffnen"
              icon={<LuExpand size={18} />}
              position="absolute"
              bottom={2}
              right={2}
              color="white"
              bg="blackAlpha.700"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              size="md"
              zIndex={2}
              onClick={openFullscreen}
              _hover={UNIFIED_HOVER}
            />
          </Box>

          {/* Thumbnails */}
          <Flex
            className="inventory-thumbnails"
            mt={3}
            gap={2}
            flexShrink={0}
            overflowX="auto"
            pb={1}
            css={{
              WebkitOverflowScrolling: 'touch',
              touchAction: 'pan-x',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': {
                display: 'none',
              },
            }}
          >
            {galleryImages.map((image) => {
              const isSelected =
                selectedImageId === image.id

              return (
                <Box
                  className="inventory-thumbnail"
                  key={image.id}
                  as="button"
                  type="button"
                  flexShrink={0}
                  w={{
                    base: '80px',
                    md: '100px',
                  }}
                  h={{
                    base: '60px',
                    md: '68px',
                  }}
                  p={0}
                  borderRadius="lg"
                  overflow="hidden"
                  border="2px solid"
                  borderColor={
                    isSelected
                      ? 'white'
                      : 'transparent'
                  }
                  onClick={() => {
                    setSelectedImageId(image.id)
                    setZoomLevel(1)
                  }}
                  transition="
                    border-color 150ms ease,
                    opacity 150ms ease,
                    transform 150ms ease
                  "
                  _hover={UNIFIED_HOVER}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    objectFit="cover"
                    objectPosition="center"
                    w="100%"
                    h="100%"
                    opacity={isSelected ? 1 : 0.5}
                  />
                </Box>
              )
            })}
          </Flex>

          {/* Mobile action buttons */}
          <Stack
            spacing={3}
            mt={4}
            display={{
              base: 'flex',
              md: 'none',
            }}
          >
            <Button
              as="a"
              href={inquiryHref}
              w="100%"
              h="46px"
              bg="#b21a18"
              color="white"
              fontWeight="600"
              fontSize="sm"
              leftIcon={<FiMail size={16} />}
              _hover={UNIFIED_HOVER}
              _active={{
                bg: '#7e110f',
              }}
            >
              Fahrzeug anfragen
            </Button>

            <Button
              as="a"
              href="tel:+41768193273"
              w="100%"
              h="46px"
              variant="outline"
              borderColor="whiteAlpha.300"
              color="white"
              fontWeight="600"
              fontSize="sm"
              leftIcon={<FiPhone size={16} />}
              _hover={UNIFIED_HOVER}
            >
              Anrufen
            </Button>
          </Stack>
        </Box>

        {/* Vehicle information */}
        <Box
          className="inventory-info-column"
          w={{
            base: '100%',
            md: '340px',
            lg: '365px',
          }}
          flexShrink={0}
          order={{
            base: -1,
            md: 0,
          }}
        >
          <Box
            className="inventory-info-card"
            h="100%"
            minH={{
              base: 'auto',
              md: '454px',
              xl: 0,
            }}
            px={{
              base: 5,
              md: 7,
            }}
            py={{
              base: 3,
              md: 8,
            }}
            borderRadius="16px"
            border="1px solid rgba(255, 255, 255, 0.10)"
            background="
              radial-gradient(
                circle at 80% 5%,
                rgba(255, 255, 255, 0.025),
                transparent 34%
              ),
              linear-gradient(
                145deg,
                #171719 0%,
                #101012 100%
              )
            "
            boxShadow="
              0 18px 45px rgba(0, 0, 0, 0.28),
              inset 0 1px 0 rgba(255, 255, 255, 0.025)
            "
          >
            <Flex
              direction="column"
              h="100%"
            >
              <Box>
                <Heading
                  className="inventory-title"
                  color="white"
                  fontSize={{
                    base: 'md',
                    md: 'xl',
                  }}
                  lineHeight="1.2"
                  fontWeight="700"
                  letterSpacing="-0.025em"
                  mb={2}
                  mt={2}
                >
                  {vehicle.title}
                </Heading>

                <Text
                  className="inventory-subtitle"
                  color="rgba(255, 255, 255, 0.52)"
                   fontSize={{
                    base: 'md',
                    md: 'xl',
                  }}
                  lineHeight="1.5"
                  mb={5}
                >
                  {vehicle.subtitle}
                </Text>

                <Box
                  h="1px"
                  bg="rgba(255, 255, 255, 0.09)"
                  mb={4}
                />

                <Text
                  className="inventory-price"
                  color="#b21a18"
                  fontSize={{ base: 'md', md: 'xl'}}
                  lineHeight="1"
                  fontWeight="700"
                  letterSpacing="-0.035em"
                  whiteSpace="nowrap"
                  mb={4}
                >
                  CHF {vehicle.price.toLocaleString('de-CH')}.–
                </Text>

                <Box
                  h="1px"
                  bg="rgba(255, 255, 255, 0.09)"
                />

                <Button
                  className="inventory-autoscout-link"
                  as="a"
                  href={vehicle.autoScoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="ghost"
                  w="100%"
                  h="66px"
                  ml={-3}
                  bg="transparent"
                  color="rgba(255, 255, 255, 0.72)"
                  borderRadius={0}
                  justifyContent="flex-start"
                  fontSize={{ base: 'sm', md: 'md'}}
                  fontWeight="400"
                  leftIcon={<FiExternalLink size={16} />}
                  rightIcon={<ChevronRightIcon boxSize={5} />}
                  display="inline-flex"
                  transformOrigin="left center"
                  transition="transform 160ms ease"
                  sx={{
                    '.chakra-button__icon:first-of-type': {
                      marginInlineEnd: '14px',
                    },
                    '.chakra-button__icon:last-of-type': {
                      marginInlineStart: 'auto',
                    },
                  }}
                  _hover={{
                    bg: 'transparent',
                    color: 'rgba(255, 255, 255, 0.72)',
                    transform: 'translateX(2px) scale(1.04)',
                  }}
                  _active={{
                    bg: 'transparent',
                  }}
                >
                  Auf AutoScout24.ch ansehen
                </Button>
              </Box>

              <Stack
                className="inventory-desktop-actions"
                spacing={3}
                mt="auto"
                pt={4}
                display={{
                  base: 'none',
                  md: 'flex',
                }}
              >
                <Button
                  as="a"
                  href={inquiryHref}
                  w="100%"
                  h="52px"
                  borderRadius="6px"
                  border="1px solid #b21a18"
                  bg="#b21a18"
                  color="white"
                  fontWeight="500"
                  fontSize="14px"
                  leftIcon={<FiMail size={16} />}
                  boxShadow="
                    0 10px 24px rgba(178, 26, 24, 0.22),
                    inset 0 1px 0 rgba(255, 255, 255, 0.10)
                  "
                  transition="all 160ms ease"
                  _hover={{
                    transform: 'translateX(2px) scale(1.04)',
                  }}
                  _active={{
                    bg: '#7e110f',
                    borderColor: '#7e110f',
                    transform: 'translateY(0)',
                  }}
                >
                  Fahrzeug anfragen
                </Button>

                <Button
                  as="a"
                  href="tel:+41768193273"
                  w="100%"
                  h="52px"
                  borderRadius="6px"
                  variant="outline"
                  borderColor="rgba(255, 255, 255, 0.12)"
                  bg="rgba(0, 0, 0, 0.08)"
                  color="rgba(255, 255, 255, 0.72)"
                  fontWeight="400"
                  fontSize="14px"
                  leftIcon={<FiPhone size={16} />}
                  transition="all 160ms ease"
                  _hover={{
                    transform: 'translateX(2px) scale(1.04)',
                  }}
                  _active={{
                    bg: 'rgba(255, 255, 255, 0.03)',
                  }}
                >
                  Anrufen
                </Button>
              </Stack>
            </Flex>
          </Box>
        </Box>
      </Flex>

   

      {/* Fullscreen image viewer */}
      <Modal
        isOpen={isFullscreenOpen}
        onClose={closeFullscreen}
        size="full"
        isCentered
      >
        <ModalOverlay bg="rgba(0, 0, 0, 0.96)" />

        <ModalContent
          bg="#080808"
          boxShadow="none"
          maxW="100vw"
          w="100vw"
          h="100dvh"
          minH="100dvh"
          m={0}
          borderRadius={0}
          overflow="hidden"
        >
          {/* Image counter */}
          <Text
            position="absolute"
            top={{
              base: 4,
              md: 6,
            }}
            left={{
              base: 4,
              md: 6,
            }}
            color="whiteAlpha.900"
            bg="blackAlpha.600"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="full"
            px={3}
            py={1.5}
            fontSize="sm"
            fontWeight="600"
            zIndex={30}
          >
            {selectedImageIndex + 1} /{' '}
            {galleryImages.length}
          </Text>

          {/* Zoom and close controls */}
          <Flex
            position="absolute"
            top={{
              base: 3,
              md: 5,
            }}
            right={{
              base: 3,
              md: 5,
            }}
            align="center"
            gap={2}
            zIndex={30}
          >
            <Flex
              display={{
                base: 'none',
                md: 'flex',
              }}
              align="center"
              gap={2}
            >
              <IconButton
                aria-label="Bild verkleinern"
                icon={<FiZoomOut size={18} />}
                color="white"
                bg="blackAlpha.700"
                border="1px solid"
                borderColor="whiteAlpha.300"
                borderRadius="full"
                onClick={handleZoomOut}
                isDisabled={zoomLevel <= 1}
                _hover={UNIFIED_HOVER}
                _disabled={{
                  opacity: 0.35,
                  cursor: 'not-allowed',
                }}
              />

              <IconButton
                aria-label="Zoom zurücksetzen"
                icon={<FiRotateCcw size={17} />}
                color="white"
                bg="blackAlpha.700"
                border="1px solid"
                borderColor="whiteAlpha.300"
                borderRadius="full"
                onClick={handleResetZoom}
                _hover={UNIFIED_HOVER}
              />

              <IconButton
                aria-label="Bild vergrößern"
                icon={<FiZoomIn size={18} />}
                color="white"
                bg="blackAlpha.700"
                border="1px solid"
                borderColor="whiteAlpha.300"
                borderRadius="full"
                onClick={handleZoomIn}
                isDisabled={zoomLevel >= 3}
                _hover={UNIFIED_HOVER}
                _disabled={{
                  opacity: 0.35,
                  cursor: 'not-allowed',
                }}
              />
            </Flex>

            <IconButton
              aria-label="Vollbild schließen"
              icon={<CloseIcon boxSize={3.5} />}
              color="white"
              bg="blackAlpha.700"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              onClick={closeFullscreen}
              _hover={UNIFIED_HOVER}
            />
          </Flex>

          <ModalBody
            p={0}
            position="relative"
            overflow="hidden"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            {/* Previous image */}
            <IconButton
              aria-label="Vorheriges Bild"
              icon={<ChevronLeftIcon boxSize={6} />}
              position="absolute"
              top="50%"
              left={2}
              transform="translateY(-50%)"
              color="white"
              bg="blackAlpha.700"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              size="md"
              zIndex={30}
              onClick={showPreviousImage}
              _hover={UNIFIED_HOVER_CENTERED}
              _active={{ transform: 'translateY(-50%) scale(0.94)' }}
            />

            {/* Image viewport */}
            <Flex
              w="100%"
              h="100dvh"
              align="center"
              justify="center"
              overflow={
                zoomLevel > 1 ? 'auto' : 'hidden'
              }
              px={{
                base: 2,
                md: 20,
              }}
              py={{
                base: 14,
                md: 8,
              }}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onDoubleClick={() => {
                setZoomLevel((currentZoom) =>
                  currentZoom === 1 ? 2 : 1,
                )
              }}
              onWheel={handleWheelZoom}
              sx={{
                touchAction:
                  zoomLevel > 1
                    ? 'pan-x pan-y'
                    : 'pan-y',
              }}
            >
              <Image
                src={selectedImage.src}
                alt={selectedImage.alt}
                display="block"
                minW="80%"
                minH="00%"
                maxW="100%"
                maxH="100%"
                objectFit="contain"
                userSelect="none"
                draggable={false}
                transform={`scale(${zoomLevel})`}
                transformOrigin="center center"
                transition="transform 150ms ease"
                borderRadius={{
                  base: 'md',
                  md: 'xl',
                }}
                cursor={{
                  base: 'default',
                  md:
                    zoomLevel > 1
                      ? 'zoom-out'
                      : 'zoom-in',
                }}
              />
            </Flex>

            {/* Next image */}
            <IconButton
              aria-label="Nächstes Bild"
              icon={<ChevronRightIcon boxSize={6} />}
              position="absolute"
              top="50%"
              right={2}
              transform="translateY(-50%)"
              color="white"
              bg="blackAlpha.700"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              size="md"
              zIndex={30}
              onClick={showNextImage}
              _hover={UNIFIED_HOVER_CENTERED}
              _active={{ transform: 'translateY(-50%) scale(0.94)' }}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
      </Container>
    </Box>
  )
}
